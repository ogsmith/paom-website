import Link from "next/link";
import { getCurrentUser, hasAccess } from "@/lib/session";
import { upcomingEvents } from "@/lib/queries";
import { EventRows, Hero, SectionHead } from "@/components/ui";

export const metadata = { title: "Events" };

export default async function Events() {
  const [user, events] = await Promise.all([getCurrentUser(), upcomingEvents()]);
  const member = !!user && (user.role === "ADMIN" || hasAccess(user.membership));
  return (
    <>
      <Hero eyebrow="Events" title="Live webinars and events" lede="Members find join links here and in the member area. Recordings go into the Education Hub afterward." />
      <section>
        <div className="wrap">
          <SectionHead title="Upcoming live webinars" action={member ? <span className="chip live">Signed in: join links shown</span> : <Link className="btn small ghost" href="/login?next=/events">Sign in to see join links</Link>} />
          <EventRows events={events} signedIn={member} />
        </div>
      </section>
      <section className="wash">
        <div className="wrap split">
          <div className="stack"><div className="eyebrow">Annual conference</div><h2>PAOM Annual Conference</h2><p className="lede">Registration and the full program are on the conference website.</p></div>
          <div className="stack" style={{ justifyContent: "center" }}><Link className="btn" href="/conference">Conference details</Link></div>
        </div>
      </section>
    </>
  );
}
