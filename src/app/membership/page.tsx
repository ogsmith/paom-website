import Link from "next/link";
import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { money } from "@/lib/format";
import { Hero } from "@/components/ui";
import { RichText } from "@/components/RichText";

export const metadata = { title: "Membership" };

export default async function Membership() {
  const [site, t] = await Promise.all([getSite(), getText("membership")]);
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")} />
      <section>
        <div className="wrap split">
          <div className="panel stack">
            <div className="eyebrow">Annual membership</div>
            <div className="price"><b>{money(site.duesCents).replace(".00", "")}</b><span>per year</span></div>
            <ul className="ticks">{t.list("benefits").map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="actions" style={{ marginTop: ".4rem" }}>
              <Link className="btn" href="/join">Join now</Link>
              <Link className="btn ghost" href="/members/account">Renew my membership</Link>
            </div>
            <RichText text={t("payNote")} className="hint" />
          </div>
          <div className="prose">
            <h2>{t("faqTitle")}</h2>
            {[1, 2, 3, 4].filter((n) => t(`faq${n}q`)).map((n) => (
              <div key={n}><h3>{t(`faq${n}q`)}</h3><RichText text={t(`faq${n}a`)} /></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
