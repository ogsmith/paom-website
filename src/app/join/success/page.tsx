import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { fulfillCheckout } from "@/lib/membership";
import { longDate } from "@/lib/format";
import { Hero } from "@/components/ui";

export const metadata = { title: "Payment received" };

export default async function Success({ searchParams }: { searchParams: { session_id?: string } }) {
  if (searchParams.session_id && stripeEnabled()) {
    try {
      // The webhook also records this; doing it here means the member sees access right away.
      await fulfillCheckout(await stripe().checkout.sessions.retrieve(searchParams.session_id));
    } catch (e) {
      console.error("[join/success]", e);
    }
  }
  const user = await getCurrentUser();
  const m = user ? await db.membership.findUnique({ where: { userId: user.id } }) : null;
  const active = m && m.status === "ACTIVE";
  return (
    <>
      <Hero eyebrow="Membership" title={active ? "You're all set" : "Payment processing"} />
      <section>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <div className="panel stack">
            {active ? (
              <>
                <div className="flash ok">Payment received. Your membership is active through {longDate(m.expiresAt)}.</div>
                <p>A receipt is on its way to <strong>{user!.email}</strong>.</p>
              </>
            ) : (
              <p>We&apos;re confirming your payment with Stripe. This usually takes a few seconds. Refresh this page, or check your member area shortly.</p>
            )}
            <div><Link className="btn" href="/members">Go to the member area</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
