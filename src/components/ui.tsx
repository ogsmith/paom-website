import { RichText } from "./RichText";
import Link from "next/link";
import type { Event, Post, Recording, Resource } from "@prisma/client";
import { longDate, monthDay, shortDate } from "@/lib/format";

export function Hero({ eyebrow, title, lede, children }: { eyebrow: string; title: string; lede?: string; children?: React.ReactNode }) {
  return (
    <section className="band page-hero">
      <div className="blob b1" aria-hidden="true" /><div className="blob b2" aria-hidden="true" />
      <div className="wrap stack hero-copy">
        <div className="eyebrow pill-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {lede && <RichText text={lede} className="lede" />}
        {children}
      </div>
      <svg className="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30c240 30 480 30 720 9S1200-6 1440 22v38H0z" /></svg>
    </section>
  );
}

export function SectionHead({ eyebrow, title, hint, action }: { eyebrow?: string; title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="head">
      <div className="stack">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {hint && <p style={{ color: "var(--muted)" }}>{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function DateBadge({ date }: { date: Date }) {
  const f = monthDay(date);
  return (
    <div className="date">
      <span>{f.m}</span>
      <b>{f.d}</b>
    </div>
  );
}

export function EventRows({ events, signedIn }: { events: Event[]; signedIn: boolean }) {
  if (!events.length) return <p className="hint" style={{ paddingBlock: "1rem" }}>No live webinars are scheduled right now. Check back soon.</p>;
  return (
    <div className="events">
      {events.map((e) => (
        <div className="event" key={e.id}>
          <DateBadge date={e.startsAt} />
          <div>
            <div className="meta">
              {longDate(e.startsAt)}
              {e.timeLabel ? ` · ${e.timeLabel}` : ""} · Live webinar
            </div>
            <h3>{e.title}</h3>
            <div className="meta">{[e.speaker, e.topic].filter(Boolean).join(" · ")}</div>
          </div>
          <div className="go">
            {signedIn ? (
              e.joinUrl ? (
                <a className="btn small" href={`/go/live/${e.id}`} target="_blank" rel="noopener">Join live</a>
              ) : (
                <span className="hint">Link coming soon</span>
              )
            ) : (
              <Link className="btn small ghost" href="/login?next=/members">Members: get link</Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArchiveList({ items, canWatch }: { items: Recording[]; canWatch: boolean }) {
  if (!items.length) return <p className="hint">No recordings yet.</p>;
  return (
    <div className="archive">
      {items.map((x) => (
        <article className="arc" key={x.id}>
          <div className="thumb"><span>{x.label || "Webinar"}</span></div>
          <div className="stack" style={{ gap: ".45rem" }}>
            <div className="meta">
              <span className="chip">{x.topic}</span> {x.airedOn ? `Aired ${shortDate(x.airedOn)}` : ""}
            </div>
            <h3>{x.title}</h3>
            {x.description && <p className="hint">{x.description}</p>}
            <div>
              {canWatch ? (
                x.videoFile ? (
                  <Link className="btn small" href={`/members/recordings/${x.id}`}>Watch recording</Link>
                ) : x.videoUrl ? (
                  <a className="btn small" href={`/go/recording/${x.id}`} target="_blank" rel="noopener">Watch recording</a>
                ) : (
                  <span className="hint">Recording link coming soon</span>
                )
              ) : (
                <Link className="btn small ghost" href="/login?next=/members/recordings">Members: sign in to watch</Link>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function ResourceGroups({ items, isMember }: { items: Resource[]; isMember: boolean }) {
  if (!items.length) return <p className="hint">No resources yet.</p>;
  const groups = Array.from(new Set(items.map((r) => r.group)));
  return (
    <div className="rgroups">
      {groups.map((g) => (
        <div className="rgroup" key={g}>
          <h3>{g}</h3>
          <div>
            {items.filter((r) => r.group === g).map((r) => {
              const locked = r.membersOnly && !isMember;
              return (
                <div className="res" key={r.id}>
                  <div className="ftype">{r.type}</div>
                  <div>
                    <strong>{r.title}</strong> {r.membersOnly && <span className="chip lock">Members</span>}
                    {r.description && <p className="hint">{r.description}</p>}
                  </div>
                  {locked ? (
                    <Link className="btn small ghost" href="/login?next=/members/resources">Members only</Link>
                  ) : r.url ? (
                    <a className="btn small ghost" href={`/go/resource/${r.id}`} target="_blank" rel="noopener">Open</a>
                  ) : (
                    <span className="hint">Coming soon</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PostsList({ posts }: { posts: Post[] }) {
  if (!posts.length) return <p className="hint">No posts yet.</p>;
  return (
    <div className="posts">
      {posts.map((p) => (
        <article className="post" key={p.id}>
          {p.imageId && (
            <Link href={`/news/${p.slug}`} tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="post-img" src={`/media/${p.imageId}`} alt="" loading="lazy" />
            </Link>
          )}
          <div className="meta">{shortDate(p.publishedAt)}</div>
          <h3><Link href={`/news/${p.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{p.title}</Link></h3>
          <p>{p.body.length > 220 ? p.body.slice(0, 217).trimEnd() + "…" : p.body}</p>
          <div><Link href={`/news/${p.slug}`}>Read more</Link></div>
        </article>
      ))}
    </div>
  );
}

export function Flash({ ok, err }: { ok?: string | null; err?: string | null }) {
  if (err) return <div className="flash err" role="alert">{err}</div>;
  if (ok) return <div className="flash ok" role="status">{ok}</div>;
  return null;
}
