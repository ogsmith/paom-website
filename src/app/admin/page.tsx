import Link from "next/link";
import { db } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import { SectionHead } from "@/components/ui";

export default async function Overview() {
  const now = new Date();
  const in30 = new Date(Date.now() + 30 * 864e5);
  const yearAgo = new Date(Date.now() - 365 * 864e5);
  const current = { status: { in: ["ACTIVE", "PAST_DUE"] as ("ACTIVE" | "PAST_DUE")[] }, expiresAt: { gt: now } };
  const [active, renewing, lapsed, pastDue, auto, dues, due, feed, unread] = await Promise.all([
    db.membership.count({ where: current }),
    db.membership.count({ where: { ...current, expiresAt: { gt: now, lte: in30 } } }),
    db.membership.count({ where: { status: { not: "PENDING" }, expiresAt: { lte: now } } }),
    db.membership.count({ where: { status: "PAST_DUE" } }),
    db.membership.count({ where: { ...current, autoRenew: true } }),
    db.payment.aggregate({ _sum: { amountCents: true }, where: { createdAt: { gte: yearAgo } } }),
    db.membership.findMany({ where: { ...current, expiresAt: { gt: now, lte: in30 } }, include: { user: true }, orderBy: { expiresAt: "asc" }, take: 10 }),
    db.activity.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.contactMessage.count({ where: { handled: false } }),
  ]);
  return (
    <>
      <SectionHead title="Overview" action={
        <div className="formrow">
          {unread ? <Link className="btn small ghost" href="/admin/messages">{unread} new message{unread > 1 ? "s" : ""}</Link> : null}
          <Link className="btn small ghost" href="/admin/events/new">Add a live event</Link>
          <Link className="btn small" href="/admin/posts/new">Add a news post</Link>
        </div>
      } />
      <div className="kpis">
        <div><span>Current members</span><b>{active}</b></div>
        <div><span>Renewing in 30 days</span><b>{renewing}</b></div>
        <div><span>Lapsed</span><b>{lapsed}</b></div>
        <div><span>Dues, last 12 months</span><b>{money(dues._sum.amountCents ?? 0)}</b></div>
        <div><span>On auto-renew</span><b>{active ? Math.round((auto / active) * 100) : 0}%</b></div>
      </div>
      {pastDue > 0 && <p className="flash err" style={{ marginTop: "1rem" }}>{pastDue} automatic renewal{pastDue > 1 ? "s" : ""} failed. Stripe retries the card and emails the member.</p>}
      <div className="grid2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
        <div className="panel stack">
          <h3>Renewals due</h3>
          {due.length ? (
            <div className="mini">{due.map((m) => (
              <Link className="rowbtn" key={m.id} href={`/admin/members/${m.userId}`}><span>{m.user.name}</span><span className="hint">{shortDate(m.expiresAt)} · {m.autoRenew ? "auto-renew on" : "manual renewal"}</span></Link>
            ))}</div>
          ) : <p className="hint">No renewals in the next 30 days.</p>}
        </div>
        <div className="panel stack">
          <h3>Recent activity</h3>
          {feed.length ? (
            <div className="mini">{feed.map((a) => (
              <div className="feed" key={a.id}><Link href={`/admin/members/${a.userId}`}>{a.user.name}</Link><span className="hint">{a.detail} · {shortDate(a.createdAt)}</span></div>
            ))}</div>
          ) : <p className="hint">No activity yet.</p>}
          <div><Link className="btn small ghost" href="/admin/activity">All activity</Link></div>
        </div>
      </div>
    </>
  );
}
