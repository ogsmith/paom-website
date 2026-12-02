import { getSite } from "@/lib/content";
import { getText } from "@/lib/pagetext";
import { RichText } from "@/components/RichText";
import { Hero } from "@/components/ui";
import { SocialLinks } from "@/components/SocialLinks";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Contact" };

export default async function Contact() {
  const [site, t] = await Promise.all([getSite(), getText("contact")]);
  return (
    <>
      <Hero eyebrow={t("eyebrow")} title={t("heroTitle")} lede={t("heroText")} />
      <section>
        <div className="wrap split">
          <ContactForm />
          <div className="prose">
            <h2>{t("otherTitle")}</h2>
            <p>Email: <strong>{site.contactEmail}</strong></p>
            <RichText text={t("otherText")} />
            <SocialLinks />
          </div>
        </div>
      </section>
    </>
  );
}
