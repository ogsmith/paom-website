import Link from "next/link";
import { getCurrentUser, hasAccess } from "@/lib/session";
import { publishedPosts, recordings, resources, upcomingEvents } from "@/lib/queries";
import { ArchiveList, EventRows, Hero, PostsList, ResourceGroups, SectionHead } from "@/components/ui";

export const metadata = { title: "Education Hub" };

export default async function Education() {
  const [user, events, recs, res, posts] = await Promise.all([getCurrentUser(), upcomingEvents(), recordings(), resources(), publishedPosts()]);
  const member = !!user && (user.role === "ADMIN" || hasAccess(user.membership));
  return (
    <>
      <Hero eyebrow="Education Hub" title="Learn live. Catch up on demand." lede="PAOM webinars, recordings, CE, and clinic resources for PAs in obesity medicine, all in one place.">
        <nav className="jump" aria-label="On this page">
          <a href="#live">Upcoming webinars</a><a href="#recordings">Recorded webinars</a><a href="#resources">Resources</a><a href="#news">News</a>
        </nav>
      </Hero>
      <section id="live">
        <div className="wrap">
          <SectionHead eyebrow="Learn live" title="Upcoming webinars" hint="Members get join links. Recordings are added to the archive afterward."
            action={member ? <span className="chip live">Signed in: join links shown</span> : <Link className="btn small ghost" href="/login?next=/education">Sign in for join links</Link>} />
          <EventRows events={events} signedIn={member} />
        </div>
      </section>
      <section id="recordings" className="tint">
        <div className="wrap">
          <SectionHead eyebrow="Catch up" title="Recorded webinars" hint={member ? "Watch any recording below." : "Recordings are a member benefit. Sign in or join to watch."}
            action={member ? undefined : <Link className="btn small" href="/join">Join to watch</Link>} />
          <ArchiveList items={recs} canWatch={member} />
        </div>
      </section>
      <section id="resources">
        <div className="wrap">
          <SectionHead eyebrow="Resources" title="CE and clinic resources" hint="Public links are open to everyone. Items marked Members need a sign-in." />
          <ResourceGroups items={res} isMember={member} />
        </div>
      </section>
      <section id="news" className="tint">
        <div className="wrap">
          <SectionHead eyebrow="News" title="Posts and announcements" />
          <PostsList posts={posts} />
        </div>
      </section>
    </>
  );
}
