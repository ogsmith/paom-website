import Link from "next/link";
import { getSite } from "@/lib/content";
import { money } from "@/lib/format";
import { publishedPosts, upcomingEvents } from "@/lib/queries";
import { DateBadge, PostsList, SectionHead } from "@/components/ui";

export default async function Home() {
  const [site, events, posts] = await Promise.all([getSite(), upcomingEvents(3), publishedPosts(3)]);
  const dues = money(site.duesCents).replace(".00", "");
  return (
    <>
      <section className="band hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">PAs in Obesity Medicine</div>
            <h1>{site.heroTitle}</h1>
            <p className="lede">{site.heroText}</p>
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
              <Link href="/events" style={{ color: "#8fd6d3", fontWeight: 600 }}>See all events</Link>
            </div>
          </aside>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="reach">
            <div><b>1,000+</b><span>PAs and students in the PAOM community group</span></div>
            <div><b>190</b><span>attendees at our first annual conference</span></div>
            <div><b>{dues}</b><span>a year for full membership</span></div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead eyebrow="What members get" title="Everything in one place, built for working clinicians" />
          <div className="grid3">
            <div className="card"><span className="chip lock" style={{ alignSelf: "flex-start" }}>Members</span><h3>Live webinars</h3><p>Evening sessions on medications, nutrition, lifestyle treatment, and running an obesity practice. Join links are posted in the member area.</p><div className="foot"><Link href="/education">View the schedule</Link></div></div>
            <div className="card"><span className="chip lock" style={{ alignSelf: "flex-start" }}>Members</span><h3>Recorded webinars</h3><p>Missed a session? Every recorded webinar is available to watch on your schedule, sorted by topic.</p><div className="foot"><Link href="/education#recordings">Browse recordings</Link></div></div>
            <div className="card"><span className="chip lock" style={{ alignSelf: "flex-start" }}>Members</span><h3>CE and clinic resources</h3><p>On-demand CE, reference sheets, templates, and patient handouts you can use in practice the next day.</p><div className="foot"><Link href="/education#resources">Browse resources</Link></div></div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead eyebrow="News" title="Latest from PAOM" action={<Link className="btn small ghost" href="/education#news">All posts</Link>} />
          <PostsList posts={posts} />
        </div>
      </section>

      <section className="wash">
        <div className="wrap split">
          <div className="stack">
            <div className="eyebrow">Annual conference</div>
            <h2>The PAOM Annual Conference</h2>
            <p className="lede">Our first conference brought 190 PAs together. Registration, the agenda, and travel details are on the conference website, run by our partner Focus Med.</p>
            <div className="actions" style={{ marginTop: ".6rem" }}><Link className="btn" href="/conference">Conference details</Link></div>
          </div>
          <div className="panel stack">
            <h3>New to PAOM?</h3>
            <p style={{ color: "var(--muted)" }}>Join online in about two minutes. Membership runs for 12 months from the day you join, and we email you before it renews.</p>
            <ul className="ticks"><li>Full access to live and recorded webinars</li><li>Members-only resources</li><li>Member announcements by email</li></ul>
            <div><Link className="btn" href="/join">Join for {dues} a year</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
