import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, memberStatusLabel } from "@/lib/session";
import { isoDate } from "@/lib/format";

export async function GET() {
  const me = await getCurrentUser();
  if (me?.role !== "ADMIN") return new NextResponse("Not allowed", { status: 403 });
  const users = await db.user.findMany({ include: { membership: true }, orderBy: { name: "asc" } });
  const rows = [["Name", "Email", "Role", "Credential", "State", "Setting", "Plan", "Dues", "Status", "Joined", "Expires", "Auto-renew", "Announcements"]];
  for (const u of users) {
    const m = u.membership;
    rows.push([u.name, u.email, u.role, u.credential ?? "", u.state ?? "", u.setting ?? "", m?.plan ?? "", m ? (m.amountCents / 100).toFixed(2) : "", memberStatusLabel(m), isoDate(m?.startedAt), isoDate(m?.expiresAt), m?.autoRenew ? "Yes" : "No", u.newsOptIn ? "Yes" : "No"]);
  }
  // Prefix cells that start with formula characters so spreadsheets don't execute them.
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="paom-members-${isoDate(new Date())}.csv"` },
  });
}
