import { requireMember } from "@/lib/session";
import { upcomingEvents } from "@/lib/queries";
import { EventRows, SectionHead } from "@/components/ui";

export const metadata = { title: "Live webinars" };

export default async function MembersHome() {
  await requireMember("/members");
  const events = await upcomingEvents();
  return (
    <>
      <SectionHead title="Live webinars" hint="Join links open the webinar room. Links appear here when each session is scheduled." />
      <EventRows events={events} signedIn />
    </>
  );
}
