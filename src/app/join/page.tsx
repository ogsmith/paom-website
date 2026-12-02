import Link from "next/link";
import { getSite } from "@/lib/content";
import { getCurrentUser, hasAccess } from "@/lib/session";
import { longDate, money } from "@/lib/format";
import { Flash, Hero } from "@/components/ui";
import { JoinForm } from "@/components/JoinForm";
import { startRenewal } from "@/app/actions/membership";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { googleEnabled } from "@/lib/google";

export const metadata = { title: "Join PAOM" };

export default async function Join({ searchParams }: { searchParams: { canceled?: string } }) {
  const [site, user] = await Promise.all([getSite(), getCurrentUser()]);
  const price = money(site.duesCents);
  let body: React.ReactNode;
  if (user && hasAccess(user.membership)) {
    body = <div className="stack"><p>You&apos;re a current member through {longDate(user.membership!.expiresAt)}.</p><div><Link className="btn" href="/members">Go to the member area</Link></div></div>;
  } else if (user) {
    body = (
      <form action={startRenewal} className="stack">
        <p>{user.membership?.startedAt ? `Welcome back, ${user.name.split(" ")[0]}. Renew for ${price} to restore access for 12 months.` : `You're signed in as ${user.email}. Pay ${price} to start your 12-month membership.`}</p>
        <label className="inline" htmlFor="r-auto"><input type="checkbox" id="r-auto" name="autoRenew" defaultChecked /> Renew automatically each year.</label>
        <div><button className="btn" type="submit">{user.membership?.startedAt ? "Renew" : "Join"} for {price}</button></div>
      </form>
    );
  } else {
    body = (
      <>
        {googleEnabled() && <><GoogleButton label="Join with Google" /><OrDivider /></>}
        <JoinForm price={price} />
      </>
    );
  }
  return (
    <>
      <Hero eyebrow="Join PAOM" title={user?.membership?.startedAt ? "Renew your membership" : "Become a member"} lede={`${price.replace(".00", "")} for 12 months of webinars, recordings, and member resources.`} />
      <section>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <div className="panel stack">
            {searchParams.canceled && <Flash err="Checkout was canceled, so you weren't charged. You can try again below." />}
            {body}
            {!user && <p className="hint">Already a member? <Link href="/login?next=/members">Sign in</Link>.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
