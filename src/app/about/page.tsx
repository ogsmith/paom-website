import { getText } from "@/lib/pagetext";
import { Hero } from "@/components/ui";
import { RichText } from "@/components/RichText";

export const metadata = { title: "About" };

export default async function About() {
  const t = await getText("about");
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")} />
      <section>
        <div className="wrap split">
          <div className="prose">
            <h2>{t("missionTitle")}</h2>
            <RichText text={t("mission")} />
            <RichText text={t("story")} />
          </div>
          <div className="panel stack">
            <h3>{t("whatTitle")}</h3>
            <ul className="ticks">{t.list("whatList").map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}
