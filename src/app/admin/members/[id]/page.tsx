import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { memberStatusLabel } from "@/lib/session";
import { isoDate, longDate, money, shortDate } from "@/lib/format";
import { Flash } from "@/components/ui";
import { extendMembership, sendReminder, setExpiry, setRole } from "@/app/actions/admin";

export default async function MemberDetail({ params, searchParams }: { params: { id: string }; searchParams: { saved?: string; err?: string } }) {
  const u = await db.user.findUnique({
    where: { id: params.id },
    include: { membership: true, payments: { orderBy: { createdAt: "desc" } }, activity: { orderBy: { createdAt: "desc" }, take: 100 } },
  });
  if (!u) notFound();
  const m = u.membership;
  const st = memberStatusLabel(m);
  return (
    <div className="stack" style={{ gap: "1.5rem" }}>
      <div className="head" style={{ marginBottom: 0 }}>
        <div className="stack" style={{ gap: ".3rem" }}>
          <Link href="/admin/members" className="hint">← All members</Link>
          <h2>{u.name}</h2>
          <span className="hint" style={{ overflowWrap: "anywhere" }}>{u.email}</span>
        </div>
        <span className={`chip ${st === "Active" ? "live" : "sample"}`}>{st}</span>
      </div>
      <Flash ok={searchParams.saved ? "Saved." : null} err={searchParams.err} />
      <div className="grid2" style={{ alignItems: "start" }}>
        <div className="panel stack">
          <h3>Plan</h3>
          <dl className="kv">
            <dt>Plan</dt><dd>{m ? `${m.plan} membership` : "No membership"}</dd>
            <dt>Dues</dt><dd>{m ? `${money(m.amountCents)} / year` : "None"}</dd>
            <dt>Status</dt><dd>{st}</dd>
            <dt>Joined</dt><dd>{m?.startedAt ? longDate(m.startedAt) : "Not yet"}</dd>
            <dt>Expires</dt><dd>{m?.expiresAt ? longDate(m.expiresAt) : "None"}</dd>
            <dt>Auto-renew</dt><dd>{m?.autoRenew ? "On" : "Off"}</dd>
            <dt>Source</dt><dd>{m?.source ?? "None"}</dd>
          </dl>
          <div className="formrow">
            <form action={extendMembership}><input type="hidden" name="userId" value={u.id} /><button className="btn small" type="submit">Extend 1 year</button></form>
            <form action={sendReminder}><input type="hidden" name="userId" value={u.id} /><button className="btn small ghost" type="submit">Email renewal reminder</button></form>
          </div>
          <form action={setExpiry} className="formrow">
            <input type="hidden" name="userId" value={u.id} />
            <label htmlFor="exp" className="sr">Expiry date</label>
            <input id="exp" type="date" name="expiresAt" defaultValue={isoDate(m?.expiresAt)} style={{ maxWidth: 200 }} />
            <button className="btn small ghost" type="submit">Set expiry date</button>
          </form>
          <p className="hint">Extending or changing dates here does not charge the member. Use it for comps, corrections, and members paid outside the site.</p>
        </div>
        <div className="panel stack">
          <h3>Profile</h3>
          <dl className="kv">
            <dt>Role</dt><dd>{u.credential ?? "Not given"}</dd>
            <dt>State</dt><dd>{u.state ?? "Not given"}</dd>
            <dt>Setting</dt><dd>{u.setting ?? "Not given"}</dd>
            <dt>Account created</dt><dd>{shortDate(u.createdAt)}</dd>
            <dt>Password set</dt><dd>{u.passwordHash ? "Yes" : "No (invite them to set one)"}</dd>
            <dt>Reminders</dt><dd>{u.remindersOn ? "On" : "Off"}</dd>
            <dt>Announcements</dt><dd>{u.newsOptIn ? "On" : "Off"}</dd>
          </dl>
          <form action={setRole} className="formrow">
            <input type="hidden" name="userId" value={u.id} />
            <label htmlFor="role" className="sr">Site role</label>
            <select id="role" name="role" defaultValue={u.role} style={{ maxWidth: 200 }}><option value="MEMBER">Member</option><option value="ADMIN">Admin</option></select>
            <button className="btn small ghost" type="submit">Update role</button>
          </form>
        </div>
      </div>
      <div className="stack">
        <h3>Payments</h3>
        <div className="tablewrap"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead><tbody>
          {u.payments.map((p) => <tr key={p.id}><td>{shortDate(p.createdAt)}</td><td>{p.description}</td><td>{money(p.amountCents)}</td></tr>)}
          {!u.payments.length && <tr><td colSpan={3} className="hint">No payments on the website yet.</td></tr>}
        </tbody></table></div>
      </div>
      <div className="stack">
        <h3>Activity</h3>
        <div className="tablewrap"><table><thead><tr><th>Date</th><th>Activity</th></tr></thead><tbody>
          {u.activity.map((a) => <tr key={a.id}><td>{shortDate(a.createdAt)}</td><td>{a.detail}</td></tr>)}
          {!u.activity.length && <tr><td colSpan={2} className="hint">No activity yet.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  );
}
