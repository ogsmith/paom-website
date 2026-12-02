import Link from "next/link";
import { getCurrentUser, hasAccess } from "@/lib/session";
import { publishedPosts, recordings, resources, upcomingEvents } from "@/lib/queries";
import { getText } from "@/lib/pagetext";
import { RichText } from "@/components/RichText";
import { ArchiveList, EventRows, Hero, PostsList, ResourceGroups, SectionHead } from "@/components/ui";

export const metadata = { title: "Events & Education" };

export default async function Education() {
  const [t, user, events, recs, res, posts] = await Promise.all([getText("education"), getCurrentUser(), upcomingEvents(), recordings(), resources(), publishedPosts(6)]);
  const member = !!user && (user.role === "ADMIN" || hasAccess(user.membership));
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")}>
        <nav className="jump" aria-label="On this page">
          <a href="#live">Upcoming webinars</a><a href="#recordings">Recorded webinars</a><a href="#resources">Resources</a><a href="#conference">Conference</a><a href="#news">News</a>
        </nav>
      </Hero>
      <section id="live">
        <div className="wrap">
          <SectionHead eyebrow="Learn live" title={t("liveTitle")} hint={t("liveHint")}
            action={member ? <span className="chip live">Signed in: join links shown</span> : <Link className="btn small ghost" href="/login?next=/education">Sign in for join links</Link>} />
          <EventRows events={events} signedIn={member} />
        </div>
      </section>
      <section id="recordings" className="tint">
        <div className="wrap">
          <SectionHead eyebrow="Catch up" title={t("recTitle")} hint={member ? "Watch any recording below." : "Recordings are a member benefit. Sign in or join to watch."}
            action={member ? undefined : <Link className="btn small" href="/join">Join to watch</Link>} />
          <ArchiveList items={recs} canWatch={member} />
        </div>
      </section>
      <section id="resources">
        <div className="wrap">
          <SectionHead eyebrow="Resources" title={t("resTitle")} hint={t("resHint")} />
          <ResourceGroups items={res} isMember={member} />
        </div>
      </section>
      <section id="conference" className="conf-band">
        <div className="rings" aria-hidden="true" />
        <div className="wrap conf-grid">
          <div className="stack"><div className="eyebrow">Annual conference</div><h2>{t("confTitle")}</h2><RichText text={t("confText")} className="lede" /></div>
          <div className="actions" style={{ marginTop: 0 }}><Link className="btn sun big" href="/conference">Conference details</Link></div>
        </div>
      </section>
      <section id="news" className="tint">
        <div className="wrap">
          <SectionHead eyebrow="News" title={t("newsTitle")} action={<Link className="btn small ghost" href="/news">All news</Link>} />
          <PostsList posts={posts} />
        </div>
      </section>
    </>
  );
}
