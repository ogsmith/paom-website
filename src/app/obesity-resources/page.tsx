import Link from "next/link";
import { db } from "@/lib/db";
import { getText } from "@/lib/pagetext";
import { getCurrentUser } from "@/lib/session";
import { Hero } from "@/components/ui";
import { RichText } from "@/components/RichText";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Obesity Resources" };

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

export default async function ObesityResources() {
  const [t, links, user] = await Promise.all([
    getText("obesity"),
    db.obesityLink.findMany({ orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { title: "asc" }] }),
    getCurrentUser(),
  ]);
  const groups = Array.from(new Set(links.map((l) => l.group)));
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")}>
        {groups.length > 1 && (
          <nav className="jump" aria-label="Resource groups">
            {groups.map((g, i) => <a key={g} href={`#g${i}`}>{g}</a>)}
          </nav>
        )}
        {user?.role === "ADMIN" && <div className="actions" style={{ marginTop: ".4rem" }}><Link className="btn sun" href="/admin/links/new">Add a link</Link><Link className="btn glass" href="/admin/links">Edit links</Link></div>}
      </Hero>
      <section>
        <div className="wrap stack" style={{ gap: "2.6rem" }}>
          {groups.length === 0 && <RichText text={t("empty")} className="hint" />}
          {groups.map((g, i) => (
            <div key={g} id={`g${i}`} className="stack" style={{ gap: "1.1rem", scrollMarginTop: "6rem" }}>
              <h2 className="group-title">{g}</h2>
              <div className="linkgrid">
                {links.filter((l) => l.group === g).map((l) => (
                  <a key={l.id} className="linkcard" href={l.url} target="_blank" rel="noopener noreferrer">
                    <span className="linkcard-top"><b>{l.title}</b><Icon name="external" size={18} /></span>
                    {l.description && <span className="linkcard-desc">{l.description}</span>}
                    <span className="linkcard-host">{host(l.url)}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
          {groups.length > 0 && <RichText text={t("note")} className="hint" />}
        </div>
      </section>
    </>
  );
}
