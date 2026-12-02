import Link from "next/link";
import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { money } from "@/lib/format";
import { publishedPosts, upcomingEvents } from "@/lib/queries";
import { DateBadge, PostsList, SectionHead } from "@/components/ui";
import { RichText } from "@/components/RichText";
import { Icon } from "@/components/Icon";

export default async function Home() {
  const [site, t, events, posts] = await Promise.all([getSite(), getText("home"), upcomingEvents(3), publishedPosts(3)]);
  const dues = money(site.duesCents).replace(".00", "");
  const card = (n: 1 | 2 | 3, icon: string, href: string, cta: string) => (
    <div className="card feature">
      <span className={`icon-badge c${n}`}><Icon name={icon} size={26} /></span>
      <h3>{t(`card${n}Title`)}</h3>
      <RichText text={t(`card${n}Text`)} />
      <div className="foot"><Link className="more" href={href}>{cta} <Icon name="arrow" size={18} /></Link></div>
    </div>
  );
  const tiles = [
    { href: "/join", icon: "heart", title: "Join or renew", text: `${dues} a year, online in minutes`, c: "sun" },
    { href: "/education#live", icon: "calendar", title: "Live webinars", text: "See what's coming up", c: "sky" },
    { href: "/education#recordings", icon: "play", title: "Recordings", text: "Watch on your schedule", c: "blue" },
    { href: "/news", icon: "news", title: "News", text: "Updates from the board", c: "navy" },
  ];
  const webinars = (
    <aside className="glass-card" aria-label="Upcoming live webinars">
      <h3><span className="live-dot" aria-hidden="true" /> Upcoming live webinars</h3>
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
      <Link className="more light" href="/education#live">See all events <Icon name="arrow" size={18} /></Link>
    </aside>
  );
  return (
    <>
      <section className="band home-hero">
        <div className="blob b1" aria-hidden="true" /><div className="blob b2" aria-hidden="true" /><div className="blob b3" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow pill-eyebrow">{t("eyebrow")}</div>
            <h1>{t("heroTitle")}</h1>
            <RichText text={t("heroText")} className="lede" />
            <div className="actions">
              <Link className="btn sun big" href="/join">Become a member <Icon name="arrow" size={20} /></Link>
              <Link className="btn glass big" href="/members">Member sign in</Link>
            </div>
          </div>
          {site.heroImageId ? (
            <figure className="hero-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${site.heroImageId}`} alt={site.heroImageAlt ?? "The PAOM Board of Directors"} />
              <figcaption><Link href="/board">Meet the board <Icon name="arrow" size={16} /></Link></figcaption>
            </figure>
          ) : webinars}
        </div>
        <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40c240 40 480 40 720 12S1200-8 1440 30v50H0z" /></svg>
      </section>

      <section className="tiles-wrap">
        <div className="wrap">
          <nav className="tiles" aria-label="Quick links">
            {tiles.map((x) => (
              <Link key={x.href} href={x.href} className={`tile ${x.c}`}>
                <span className="tile-icon"><Icon name={x.icon} size={26} /></span>
                <span className="tile-text"><b>{x.title}</b><span>{x.text}</span></span>
                <Icon name="arrow" size={20} className="tile-arrow" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {site.heroImageId && (
        <section className="tint next-band">
          <div className="wrap">{webinars}</div>
        </section>
      )}

      <section>
        <div className="wrap photo-split">
          <figure className="photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/clinic.jpg" alt="A clinician talking with a patient in a bright clinic office" loading="lazy" />
            <figcaption className="badge"><Icon name="heart" size={22} /> Patient-centered care</figcaption>
          </figure>
          <div className="stack">
            <div className="eyebrow">{t("careEyebrow")}</div>
            <h2>{t("careTitle")}</h2>
            <RichText text={t("careText")} className="lede" />
            <div className="actions" style={{ marginTop: ".4rem" }}>
              <Link className="btn big" href="/about">About PAOM <Icon name="arrow" size={20} /></Link>
              <Link className="btn ghost big" href="/obesity-resources">Obesity resources</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tint">
        <div className="wrap">
          <SectionHead eyebrow={t("membersEyebrow")} title={t("membersTitle")} />
          <div className="grid3">
            {card(1, "mic", "/education", "View the schedule")}
            {card(2, "play", "/education#recordings", "Browse recordings")}
            {card(3, "book", "/education#resources", "Browse resources")}
          </div>
        </div>
      </section>

      <section className="conf-band">
        <div className="rings" aria-hidden="true" />
        <div className="wrap conf-grid">
          <div className="stack">
            <div className="eyebrow">{t("confEyebrow")}</div>
            <h2>{t("confTitle")}</h2>
            <RichText text={t("confText")} className="lede" />
          </div>
          <div className="actions" style={{ marginTop: 0 }}>
            <Link className="btn sun big" href="/conference">Conference details <Icon name="arrow" size={20} /></Link>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <SectionHead eyebrow="News" title={t("newsTitle")} action={<Link className="btn small ghost" href="/news">All news <Icon name="arrow" size={16} /></Link>} />
          <PostsList posts={posts} />
        </div>
      </section>

      <section className="wash join-band">
        <div className="wrap split">
          <div className="stack">
            <div className="eyebrow">Membership</div>
            <h2>{t("joinTitle")}</h2>
            <RichText text={t("joinText")} className="lede" />
          </div>
          <div className="panel price-card stack">
            <div className="price"><b>{dues}</b><span>per year</span></div>
            <ul className="ticks">{t.list("joinList").map((x) => <li key={x}>{x}</li>)}</ul>
            <div><Link className="btn sun big" href="/join">Join for {dues} a year <Icon name="arrow" size={20} /></Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
