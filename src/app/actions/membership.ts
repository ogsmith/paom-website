"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSite } from "@/lib/content";
import { createSession, getCurrentUser, hashPassword, hasAccess, requireUser, verifyPassword } from "@/lib/session";
import { portalConfiguration, stripe, stripeEnabled } from "@/lib/stripe";
import { createAutoRenewSetup, createCheckout } from "@/lib/membership";
import { logActivity } from "@/lib/activity";
import { addYear, money } from "@/lib/format";
import { appUrl } from "@/lib/email";
import type { FormState } from "./auth";

const joinSchema = z.object({
  first: z.string().trim().min(1, "Add your first name.").max(60),
  last: z.string().trim().min(1, "Add your last name.").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Your password needs at least 8 characters.").max(200),
  credential: z.string().trim().max(60),
  state: z.string().trim().max(40).optional(),
  setting: z.string().trim().max(60),
});

/** Local development without Stripe keys: activate immediately so the flow can be tested. */
async function devActivate(userId: string, amountCents: number, kind: "join" | "renew") {
  const m = await db.membership.findUnique({ where: { userId } });
  const now = new Date();
  const expiresAt = addYear(m?.expiresAt && m.expiresAt > now ? m.expiresAt : now);
  await db.membership.update({ where: { userId }, data: { status: "ACTIVE", startedAt: m?.startedAt ?? now, expiresAt } });
  await db.payment.create({ data: { userId, amountCents, description: `${kind === "join" ? "New membership" : "Membership renewal"} (dev, no charge)` } });
  await logActivity(userId, kind, `${kind === "join" ? "Joined PAOM" : "Renewed"}, paid ${money(amountCents)} (dev)`);
}

const devMode = () => !stripeEnabled() && process.env.NODE_ENV !== "production";

export async function startJoin(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = joinSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { err: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  const d = parsed.data;
  const autoRenew = fd.get("autoRenew") === "on";
  const site = await getSite();

  let user = await db.user.findUnique({ where: { email: d.email }, include: { membership: true } });
  if (user) {
    if (!user.passwordHash) return { err: "You already have a PAOM account from the MyPA Network. Use “Set or reset your password” on the sign-in page, then renew from your member area." };
    if (!(await verifyPassword(d.password, user.passwordHash))) return { err: "An account with this email already exists. Sign in to renew your membership." };
    if (hasAccess(user.membership)) return { err: "You're already a current member. Sign in to reach the member area." };
  } else {
    user = await db.user.create({
      data: {
        email: d.email,
        name: `${d.first} ${d.last}`,
        passwordHash: await hashPassword(d.password),
        credential: d.credential,
        state: d.state || null,
        setting: d.setting,
        newsOptIn: fd.get("newsOptIn") === "on",
        membership: { create: { amountCents: site.duesCents, status: "PENDING", autoRenew } },
      },
      include: { membership: true },
    });
  }
  if (!user.membership) await db.membership.create({ data: { userId: user.id, amountCents: site.duesCents, status: "PENDING", autoRenew } });
  await createSession(user.id);

  if (devMode()) {
    await devActivate(user.id, site.duesCents, "join");
    redirect("/join/success?dev=1");
  }
  redirect(await createCheckout({ userId: user.id, email: user.email, amountCents: site.duesCents, autoRenew, kind: "join" }));
}

export async function startRenewal(fd: FormData) {
  const user = await requireUser("/members/account");
  const site = await getSite();
  const autoRenew = fd.get("autoRenew") === "on" && !user.membership?.stripeSubscriptionId;
  if (!user.membership) await db.membership.create({ data: { userId: user.id, amountCents: site.duesCents, status: "PENDING" } });
  if (devMode()) {
    await devActivate(user.id, site.duesCents, "renew");
    redirect("/join/success?dev=1");
  }
  redirect(await createCheckout({ userId: user.id, email: user.email, amountCents: site.duesCents, autoRenew, kind: "renew" }));
}

export async function setAutoRenew(fd: FormData) {
  const user = await requireUser("/members/account");
  const m = user.membership;
  const on = fd.get("on") === "1";
  if (!m) redirect("/join");
  if (m.stripeSubscriptionId && stripeEnabled()) {
    await stripe().subscriptions.update(m.stripeSubscriptionId, { cancel_at_period_end: !on });
    await db.membership.update({ where: { id: m.id }, data: { autoRenew: on } });
  } else if (on && hasAccess(m) && m.expiresAt) {
    if (devMode()) await db.membership.update({ where: { id: m.id }, data: { autoRenew: true } });
    else redirect(await createAutoRenewSetup({ userId: user.id, email: user.email, amountCents: (await getSite()).duesCents, expiresAt: m.expiresAt }));
  } else {
    await db.membership.update({ where: { id: m.id }, data: { autoRenew: on } });
  }
  await logActivity(user.id, "renew", on ? "Turned on automatic renewal" : "Turned off automatic renewal");
  revalidatePath("/members/account");
  redirect("/members/account?saved=1");
}

export async function updatePrefs(fd: FormData) {
  const user = await requireUser("/members/account");
  await db.user.update({ where: { id: user.id }, data: { remindersOn: fd.get("remindersOn") === "on", newsOptIn: fd.get("newsOptIn") === "on" } });
  revalidatePath("/members/account");
  redirect("/members/account?saved=1");
}

export async function openBillingPortal() {
  const user = await getCurrentUser();
  const customer = user?.membership?.stripeCustomerId;
  if (!user || !customer || !stripeEnabled()) redirect("/members/account");
  const s = await stripe().billingPortal.sessions.create({ customer, configuration: await portalConfiguration(), return_url: `${appUrl()}/members/account` });
  redirect(s.url);
}
