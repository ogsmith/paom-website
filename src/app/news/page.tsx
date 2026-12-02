import Link from "next/link";
import { getText } from "@/lib/pagetext";
import { getCurrentUser } from "@/lib/session";
import { newsPage } from "@/lib/queries";
import { shortDate } from "@/lib/format";
import { Hero } from "@/components/ui";
import { RichText } from "@/components/RichText";

export const metadata = { title: "News" };

const excerpt = (s: string) => (s.length > 260 ? s.slice(0, 257).trimEnd() + "…" : s);

export default async function News({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const [t, { posts, total, pages }, user] = await Promise.all([getText("news"), newsPage(q, page), getCurrentUser()]);
  const href = (n: number) => `/news?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { page: String(n) } : {}) })}`;
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")}>
        {user?.role === "ADMIN" && <div className="actions" style={{ marginTop: ".4rem" }}><Link className="btn sun" href="/admin/posts/new">Add a news post</Link></div>}
      </Hero>
      <section>
        <div className="wrap">
          <form className="newssearch" action="/news" role="search">
            <label htmlFor="news-q" className="sr">Search news</label>
            <input id="news-q" name="q" type="search" defaultValue={q} placeholder="Search by title or keyword" />
            <button className="btn" type="submit">Search</button>
            {q && <Link className="btn ghost" href="/news">Clear</Link>}
          </form>
          {q && <p className="hint" style={{ marginBottom: "1rem" }}>{total} result{total === 1 ? "" : "s"} for “{q}”</p>}

          {posts.length === 0 ? (
            q ? <p className="hint">Nothing matched. Try a different word.</p> : <RichText text={t("empty")} className="hint" />
          ) : (
            <div className="newslist">
              {posts.map((p) => (
                <article key={p.id} className={`newsitem${p.imageId ? " has-img" : ""}`}>
                  {p.imageId && (
                    <Link href={`/news/${p.slug}`} tabIndex={-1} aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/media/${p.imageId}`} alt="" loading="lazy" />
                    </Link>
                  )}
                  <div className="stack" style={{ gap: ".4rem" }}>
                    <div className="meta">
                      {p.pinned && <span className="chip lock">Pinned</span>}
                      <span>{shortDate(p.publishedAt)}</span>
                      {p.author && <span>· Posted by {p.author}</span>}
                    </div>
                    <h2><Link href={`/news/${p.slug}`}>{p.title}</Link></h2>
                    <p>{excerpt(p.body)}</p>
                    <div><Link href={`/news/${p.slug}`}>Read more<span className="sr"> about {p.title}</span></Link></div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav className="pager" aria-label="News pages">
              {page > 1 ? <Link className="btn small ghost" href={href(page - 1)}>Newer</Link> : <span />}
              <span className="hint">Page {page} of {pages}</span>
              {page < pages && <Link className="btn small ghost" href={href(page + 1)}>Older</Link>}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
