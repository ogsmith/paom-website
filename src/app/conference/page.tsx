import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { RichText } from "@/components/RichText";
import { Hero } from "@/components/ui";

export const metadata = { title: "Annual Conference" };

export default async function Conference() {
  const [site, t] = await Promise.all([getSite(), getText("conference")]);
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")} />
      <section>
        <div className="wrap split">
          <div className="prose">
            <h2>{t("regTitle")}</h2>
            <RichText text={t("regText")} />
            <div className="actions">
              {site.conferenceUrl ? (
                <a className="btn" href={site.conferenceUrl} target="_blank" rel="noopener noreferrer">Go to the conference site</a>
              ) : (
                <p className="hint">The conference site link will be posted here soon.</p>
              )}
            </div>
          </div>
          <div className="panel stack">
            <h3>{t("sideTitle")}</h3>
            <RichText text={t("sideText")} />
          </div>
        </div>
      </section>
    </>
  );
}
