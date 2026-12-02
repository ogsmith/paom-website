import { db } from "@/lib/db";
import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { Hero } from "@/components/ui";
import { RichText } from "@/components/RichText";

export const metadata = { title: "Board of Directors" };

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export default async function Board() {
  const [t, site, board] = await Promise.all([getText("board"), getSite(), db.boardMember.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })]);
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")} />
      {site.heroImageId && (
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="group-photo" src={`/media/${site.heroImageId}`} alt={site.heroImageAlt ?? "The PAOM Board of Directors"} />
        </div>
      )}
      <section>
        <div className="wrap">
          {board.length ? (
            <div className="board">
              {board.map((m) => (
                <article className="board-card" key={m.id}>
                  {m.imageId ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="board-photo" src={`/media/${m.imageId}`} alt={`Photo of ${m.name}`} width={160} height={160} loading="lazy" />
                  ) : (
                    <div className="board-photo board-initials" aria-hidden="true">{initials(m.name)}</div>
                  )}
                  <div className="stack" style={{ gap: ".35rem" }}>
                    <h2 className="board-name">{m.name}{m.credentials ? <span>, {m.credentials}</span> : null}</h2>
                    {m.title && <div className="eyebrow">{m.title}</div>}
                    {m.bio && <div className="prose"><RichText text={m.bio} /></div>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <RichText text={t("empty")} className="hint" />
          )}
        </div>
      </section>
    </>
  );
}
