import { db } from "@/lib/db";
import { getSite } from "@/lib/content";
import { hasAccess, memberStatusLabel, requireUser } from "@/lib/session";
import { longDate, money, shortDate } from "@/lib/format";
import { Flash, SectionHead } from "@/components/ui";
import { openBillingPortal, setAutoRenew, startRenewal, updatePrefs } from "@/app/actions/membership";

export const metadata = { title: "My membership" };

export default async function Account({ searchParams }: { searchParams: { saved?: string; canceled?: string } }) {
  const user = await requireUser("/members/account");
  const site = await getSite();
  const m = user.membership;
  const status = memberStatusLabel(m);
  const payments = await db.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 });
  const days = m?.expiresAt ? Math.ceil((m.expiresAt.getTime() - Date.now()) / 864e5) : null;
  const access = hasAccess(m);
  return (
    <div className="stack" style={{ gap: "1.5rem" }}>
      <SectionHead title="My membership" action={<span className={`chip ${status === "Active" ? "live" : "sample"}`}>{status}</span>} />
      <Flash ok={searchParams.saved ? "Saved." : null} err={searchParams.canceled ? "Checkout was canceled, so nothing changed." : null} />
      {!access && (
        <div className="panel stack">
          <h3>{m?.status === "PENDING" ? "Finish joining" : "Renew to restore access"}</h3>
          <p className="hint">Membership is {money(site.duesCents)} for 12 months and unlocks live webinar links, recordings, and member resources.</p>
          <form action={startRenewal} className="formrow">
            <label className="inline" htmlFor="ra"><input type="checkbox" id="ra" name="autoRenew" defaultChecked /> Renew automatically each year</label>
            <button className="btn" type="submit">Pay {money(site.duesCents)}</button>
          </form>
        </div>
      )}
      <div className="grid2" style={{ alignItems: "start" }}>
        <div className="panel stack">
          <dl className="kv">
            <dt>Name</dt><dd>{user.name}</dd>
            <dt>Email</dt><dd style={{ overflowWrap: "anywhere" }}>{user.email}</dd>
            <dt>Plan</dt><dd>{m?.plan ?? "Annual"}, {money(m?.amountCents ?? site.duesCents)}</dd>
            <dt>Valid through</dt><dd>{m?.expiresAt ? longDate(m.expiresAt) : "Not active"}</dd>
            {days !== null && days > 0 && <><dt>Days left</dt><dd>{days}</dd></>}
          </dl>
          {access && (
            <form action={startRenewal}><button className="btn ghost small" type="submit">Renew early for another year</button></form>
          )}
          {m?.stripeCustomerId && (
            <form action={openBillingPortal}><button className="link-btn" type="submit">Update card or download receipts</button></form>
          )}
        </div>
        <div className="panel">
          <div className="toggle" style={{ borderTop: 0, paddingTop: 0 }}>
            <div><strong>Automatic renewal</strong><p className="hint">{m?.autoRenew ? `On. We'll charge your card on ${longDate(m.expiresAt)}.` : "Off. Your membership ends on its renewal date unless you renew."}</p></div>
            <form action={setAutoRenew}><input type="hidden" name="on" value={m?.autoRenew ? "0" : "1"} /><button className="switch" role="switch" aria-checked={!!m?.autoRenew} aria-label="Automatic renewal" type="submit" disabled={!access && !m?.autoRenew} /></form>
          </div>
          <form action={updatePrefs} className="stack" style={{ gap: 0 }}>
            <label className="inline toggle" htmlFor="p-rem"><input type="checkbox" id="p-rem" name="remindersOn" defaultChecked={user.remindersOn} /> <span><strong>Renewal reminders</strong><br /><span className="hint">Email 30 days and 7 days before my membership ends.</span></span></label>
            <label className="inline toggle" htmlFor="p-news"><input type="checkbox" id="p-news" name="newsOptIn" defaultChecked={user.newsOptIn} /> <span><strong>Member announcements</strong><br /><span className="hint">Event updates and PAOM news.</span></span></label>
            <div style={{ paddingTop: ".8rem" }}><button className="btn small" type="submit">Save email settings</button></div>
          </form>
        </div>
      </div>
      {payments.length > 0 && (
        <div className="stack">
          <h3>Payments</h3>
          <div className="tablewrap"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead><tbody>
            {payments.map((p) => <tr key={p.id}><td>{shortDate(p.createdAt)}</td><td>{p.description}</td><td>{money(p.amountCents)}</td></tr>)}
          </tbody></table></div>
        </div>
      )}
    </div>
  );
}
