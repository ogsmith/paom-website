import Link from "next/link";
import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { money } from "@/lib/format";
import { publishedPosts, upcomingEvents } from "@/lib/queries";
import { DateBadge, PostsList, SectionHead } from "@/components/ui";
import { RichText } from "@/components/RichText";

export default async function Home() {
  const [site, t, events, posts] = await Promise.all([getSite(), getText("home"), upcomingEvents(3), publishedPosts(3)]);
  const dues = money(site.duesCents).replace(".00", "");
  const card = (n: 1 | 2 | 3, href: string, cta: string) => (
    <div className="card">
      <span className="chip lock" style={{ alignSelf: "flex-start" }}>Members</span>
      <h3>{t(`card${n}Title`)}</h3>
      <RichText text={t(`card${n}Text`)} />
      <div className="foot"><Link href={href}>{cta}</Link></div>
    </div>
  );
  return (
    <>
      <section className="band hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">{t("eyebrow")}</div>
            <h1>{t("heroTitle")}</h1>
            <RichText text={t("heroText")} className="lede" />
            <div className="actions">
              <Link className="btn" href="/join">Become a member</Link>
              <Link className="btn light" href="/members">Member sign in</Link>
            </div>
          </div>
          <aside className="scale-card" aria-label="Upcoming live webinars">
            <h3>Upcoming live webinars</h3>
            <div className="next-up">
              {events.length ? events.map((e) => (
                <div className="row" key={e.id}>
                  <DateBadge date={e.startsAt} />
                  <div>
                    <strong>{e.title}</strong>
                    <p>{e.timeLabel ? `${e.timeLabel} · ` : ""}Live webinar</p>
                  </div>
                </div>
              )) : <p>New sessions will be posted soon.</p>}
            </div>
            <div style={{ marginTop: "1rem" }}>
              <Link href="/events" style={{ color: "#8fd0f2", fontWeight: 600 }}>See all events</Link>
            </div>
          </aside>
        </div>
      </section>

      <section>
        <div className="wrap">
          <SectionHead eyebrow={t("membersEyebrow")} title={t("membersTitle")} />
          <div className="grid3">
            {card(1, "/education", "View the schedule")}
            {card(2, "/education#recordings", "Browse recordings")}
            {card(3, "/education#resources", "Browse resources")}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead eyebrow="News" title={t("newsTitle")} action={<Link className="btn small ghost" href="/education#news">All posts</Link>} />
          <PostsList posts={posts} />
        </div>
      </section>

      <section className="wash">
        <div className="wrap split">
          <div className="stack">
            <div className="eyebrow">{t("confEyebrow")}</div>
            <h2>{t("confTitle")}</h2>
            <RichText text={t("confText")} className="lede" />
            <div className="actions" style={{ marginTop: ".6rem" }}><Link className="btn" href="/conference">Conference details</Link></div>
          </div>
          <div className="panel stack">
            <h3>{t("joinTitle")}</h3>
            <RichText text={t("joinText")} style={{ color: "var(--muted)" }} />
            <ul className="ticks">{t.list("joinList").map((x) => <li key={x}>{x}</li>)}</ul>
            <div><Link className="btn" href="/join">Join for {dues} a year</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
