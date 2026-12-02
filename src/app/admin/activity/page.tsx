import Link from "next/link";
import { db } from "@/lib/db";
import { shortDate } from "@/lib/format";
import { SectionHead } from "@/components/ui";

const PAGE = 100;
const TYPES = [["", "All"], ["signin", "Sign-ins"], ["watch", "Recordings"], ["live", "Live joins"], ["resource", "Resources"], ["join", "Joins"], ["renew", "Renewals"], ["payment", "Payment issues"], ["reminder", "Reminders"], ["admin", "Admin changes"]] as const;

export default async function Activity({ searchParams }: { searchParams: { type?: string; page?: string } }) {
  const type = TYPES.some(([k]) => k === searchParams.type) ? searchParams.type! : "";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const where = type ? { type } : {};
  const [total, rows] = await Promise.all([
    db.activity.count({ where }),
    db.activity.findMany({ where, include: { user: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
  ]);
  const href = (o: { type?: string; page?: number }) => `/admin/activity?${new URLSearchParams({ ...(o.type ?? type ? { type: o.type ?? type } : {}), ...(o.page && o.page > 1 ? { page: String(o.page) } : {}) })}`;
  return (
    <>
      <SectionHead title="Activity" hint="Sign-ins, recordings watched, live joins, resources opened, payments, and admin changes across all members." />
      <div className="filters">{TYPES.map(([k, l]) => <Link key={k} className="pill" aria-current={k === type ? "true" : undefined} href={href({ type: k, page: 1 })}>{l}</Link>)}</div>
      <div className="tablewrap"><table><thead><tr><th>Date</th><th>Member</th><th>Activity</th></tr></thead><tbody>
        {rows.map((a) => <tr key={a.id}><td>{shortDate(a.createdAt)}</td><td><Link href={`/admin/members/${a.userId}`}>{a.user.name}</Link></td><td>{a.detail}</td></tr>)}
        {!rows.length && <tr><td colSpan={3} className="hint">No activity yet.</td></tr>}
      </tbody></table></div>
      {total > PAGE && (
        <div className="pager">
          {page > 1 && <Link className="btn small ghost" href={href({ page: page - 1 })}>Newer</Link>}
          <span className="hint">Page {page} of {Math.ceil(total / PAGE)}</span>
          {page * PAGE < total && <Link className="btn small ghost" href={href({ page: page + 1 })}>Older</Link>}
        </div>
      )}
    </>
  );
}
