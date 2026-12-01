import Link from "next/link";
import { getSite } from "@/lib/content";
import { money } from "@/lib/format";
import { Hero } from "@/components/ui";

export const metadata = { title: "Membership" };

export default async function Membership() {
  const site = await getSite();
  return (
    <>
      <Hero eyebrow="Membership" title="Join PAOM" lede="One membership, one price. It covers every live webinar, the recorded webinar library, and member resources for 12 months." />
      <section>
        <div className="wrap split">
          <div className="panel stack">
            <div className="eyebrow">Annual membership</div>
            <div className="price"><b>{money(site.duesCents).replace(".00", "")}</b><span>per year</span></div>
            <ul className="ticks">
              <li>Live webinars with join links in your member area</li>
              <li>Access to every recorded webinar</li>
              <li>Members-only clinic resources and templates</li>
              <li>Member announcements and event updates by email</li>
              <li>Renewal reminders before your membership ends</li>
            </ul>
            <div className="actions" style={{ marginTop: ".4rem" }}>
              <Link className="btn" href="/join">Join now</Link>
              <Link className="btn ghost" href="/members/account">Renew my membership</Link>
            </div>
            <p className="hint">Card payments are processed securely by Stripe. PAOM never sees or stores your card number.</p>
          </div>
          <div className="prose">
            <h2>Common questions</h2>
            <div><h3>Who can join?</h3><p>Practicing PAs, PA students, and other clinicians with an interest in obesity medicine.</p></div>
            <div><h3>When does my membership renew?</h3><p>Twelve months after you join. We email you 30 days and 7 days before it ends. You can turn automatic renewal on or off in your member area.</p></div>
            <div><h3>I joined through the MyPA Network. Do I need to join again?</h3><p>No. Current members are being moved over. Use <Link href="/forgot-password">Set or reset your password</Link> with the email you used on the MyPA Network.</p></div>
            <div><h3>Does membership include the conference?</h3><p>Conference registration is separate and handled on the conference website.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
