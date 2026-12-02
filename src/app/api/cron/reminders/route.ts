import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appUrl, sendEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { longDate, money } from "@/lib/format";
import { sendDueAnnouncements } from "@/lib/announce";

/**
 * Daily job (Vercel Cron, see vercel.json). Sends renewal reminders 30 and 7 days
 * before expiry, a lapse notice after expiry, and marks expired memberships LAPSED.
 * Each reminder is sent once per expiry date, so the job is safe to re-run.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const now = new Date();
  const day = 864e5;
  const sent: string[] = [];

  const windows = [
    { kind: "renew-30", from: new Date(+now + 7 * day), to: new Date(+now + 30 * day) },
    { kind: "renew-7", from: now, to: new Date(+now + 7 * day) },
  ] as const;

  for (const w of windows) {
    const due = await db.membership.findMany({
      where: { status: { in: ["ACTIVE", "PAST_DUE"] }, expiresAt: { gt: w.from, lte: w.to }, user: { remindersOn: true } },
      include: { user: true },
    });
    for (const m of due) {
      const already = await db.reminderLog.findUnique({ where: { userId_kind_forExpiry: { userId: m.userId, kind: w.kind, forExpiry: m.expiresAt! } } });
      if (already) continue;
      const first = m.user.name.split(" ")[0];
      const text = m.autoRenew
        ? `Hi ${first},\n\nYour PAOM membership renews automatically on ${longDate(m.expiresAt)}, and we'll charge ${money(m.amountCents)} to your card on file.\n\nWant to change that? Manage renewal here: ${appUrl()}/members/account\n\nPAs in Obesity Medicine`
        : `Hi ${first},\n\nYour PAOM membership ends on ${longDate(m.expiresAt)}. Renew to keep access to live webinar links, recordings, and member resources:\n\n${appUrl()}/members/account\n\nPAs in Obesity Medicine`;
      await sendEmail({ to: m.user.email, subject: m.autoRenew ? "Your PAOM membership renews soon" : "Your PAOM membership is ending soon", text });
      await db.reminderLog.create({ data: { userId: m.userId, kind: w.kind, forExpiry: m.expiresAt! } });
      await logActivity(m.userId, "reminder", `Renewal reminder emailed (${w.kind === "renew-30" ? "30 days" : "7 days"})`);
      sent.push(`${w.kind}:${m.user.email}`);
    }
  }

  const expired = await db.membership.findMany({
    where: { status: { in: ["ACTIVE", "PAST_DUE"] }, expiresAt: { lte: now } },
    include: { user: true },
  });
  for (const m of expired) {
    await db.membership.update({ where: { id: m.id }, data: { status: "LAPSED" } });
    const already = await db.reminderLog.findUnique({ where: { userId_kind_forExpiry: { userId: m.userId, kind: "lapsed", forExpiry: m.expiresAt! } } });
    if (!already && m.user.remindersOn) {
      await sendEmail({
        to: m.user.email,
        subject: "Your PAOM membership has ended",
        text: `Hi ${m.user.name.split(" ")[0]},\n\nYour PAOM membership ended on ${longDate(m.expiresAt)}. We'd love to have you back. Renew in a minute here:\n\n${appUrl()}/members/account\n\nPAs in Obesity Medicine`,
      });
      await db.reminderLog.create({ data: { userId: m.userId, kind: "lapsed", forExpiry: m.expiresAt! } });
      sent.push(`lapsed:${m.user.email}`);
    }
    await logActivity(m.userId, "renew", "Membership lapsed");
  }

  const announcements = await sendDueAnnouncements();
  return NextResponse.json({ ok: true, reminders: sent.length, lapsed: expired.length, announcements });
}
