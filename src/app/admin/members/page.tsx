import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { memberStatusLabel } from "@/lib/session";
import { money, shortDate } from "@/lib/format";
import { SectionHead } from "@/components/ui";

const PAGE = 50;
const FILTERS = ["All", "Current", "Renewing soon", "Lapsed", "Payment due", "Pending"] as const;

function where(status: string, q: string): Prisma.UserWhereInput {
  const now = new Date();
  const in30 = new Date(Date.now() + 30 * 864e5);
  const w: Prisma.UserWhereInput = {};
  if (q) w.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { state: { contains: q, mode: "insensitive" } }, { setting: { contains: q, mode: "insensitive" } }];
  if (status === "Current") w.membership = { status: { in: ["ACTIVE", "PAST_DUE"] }, expiresAt: { gt: now } };
  if (status === "Renewing soon") w.membership = { status: { in: ["ACTIVE", "PAST_DUE"] }, expiresAt: { gt: now, lte: in30 } };
  if (status === "Lapsed") w.membership = { status: { not: "PENDING" }, expiresAt: { lte: now } };
  if (status === "Payment due") w.membership = { status: "PAST_DUE" };
  if (status === "Pending") w.membership = { status: "PENDING" };
  return w;
}

export default async function Members({ searchParams }: { searchParams: { q?: string; status?: string; page?: string } }) {
  const q = (searchParams.q ?? "").trim();
  const status = FILTERS.includes(searchParams.status as (typeof FILTERS)[number]) ? searchParams.status! : "All";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const w = where(status, q);
  const [total, users] = await Promise.all([
    db.user.count({ where: w }),
    db.user.findMany({ where: w, include: { membership: true }, orderBy: { name: "asc" }, skip: (page - 1) * PAGE, take: PAGE }),
  ]);
  const qs = (o: Record<string, string | number>) => "?" + new URLSearchParams({ ...(q ? { q } : {}), ...(status !== "All" ? { status } : {}), ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)])) }).toString();
  return (
    <>
      <SectionHead title="Members" hint={`${total} ${status === "All" ? "accounts" : status.toLowerCase() + " members"}${q ? ` matching “${q}”` : ""}. Select a member to see their plan and activity.`}
        action={<div className="formrow"><Link className="btn small ghost" href={`/admin/members/export${qs({})}`}>Download CSV</Link><Link className="btn small" href="/admin/members/new">Add member</Link></div>} />
      <form className="toolbar" action="/admin/members">
        <label htmlFor="m-q" className="sr">Search members</label>
        <input id="m-q" name="q" defaultValue={q} placeholder="Search name, email, state, setting" />
        {status !== "All" && <input type="hidden" name="status" value={status} />}
        <button className="btn small" type="submit">Search</button>
      </form>
      <div className="filters">
        {FILTERS.map((f) => <Link key={f} className="pill" aria-current={f === status ? "true" : undefined} href={`/admin/members?${new URLSearchParams({ ...(q ? { q } : {}), ...(f !== "All" ? { status: f } : {}) })}`}>{f}</Link>)}
      </div>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Name</th><th>Plan</th><th>Status</th><th>Joined</th><th>Expires</th><th>Auto-renew</th></tr></thead>
          <tbody>
            {users.map((u) => {
              const st = memberStatusLabel(u.membership);
              return (
                <tr key={u.id}>
                  <td><Link href={`/admin/members/${u.id}`}><strong>{u.name}</strong></Link>{u.role === "ADMIN" && <> <span className="chip lock">Admin</span></>}<div className="hint">{u.email}</div></td>
                  <td>{u.membership ? `${u.membership.plan} · ${money(u.membership.amountCents)}` : "None"}</td>
                  <td><span className={`chip ${st === "Active" ? "live" : st === "Renewing soon" || st === "Payment due" ? "sample" : ""}`}>{st}</span></td>
                  <td>{shortDate(u.membership?.startedAt)}</td>
                  <td>{shortDate(u.membership?.expiresAt)}</td>
                  <td>{u.membership?.autoRenew ? "On" : "Off"}</td>
                </tr>
              );
            })}
            {!users.length && <tr><td colSpan={6} className="hint">No members match.</td></tr>}
          </tbody>
        </table>
      </div>
      {total > PAGE && (
        <div className="pager">
          {page > 1 && <Link className="btn small ghost" href={`/admin/members${qs({ page: page - 1 })}`}>Previous</Link>}
          <span className="hint">Page {page} of {Math.ceil(total / PAGE)}</span>
          {page * PAGE < total && <Link className="btn small ghost" href={`/admin/members${qs({ page: page + 1 })}`}>Next</Link>}
        </div>
      )}
    </>
  );
}
