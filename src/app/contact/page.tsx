import { getSite } from "@/lib/content";
import { Hero } from "@/components/ui";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Contact" };

export default async function Contact() {
  const site = await getSite();
  return (
    <>
      <Hero eyebrow="Contact" title="Get in touch" lede="Questions about membership, webinars, or speaking at a PAOM event? Send us a note." />
      <section>
        <div className="wrap split">
          <ContactForm />
          <div className="prose">
            <h2>Other ways to reach us</h2>
            <p>Email: <strong>{site.contactEmail}</strong></p>
            <p>Join the conversation in the <a href="https://www.facebook.com/groups/PAsinObesityMedicine" target="_blank" rel="noopener noreferrer">PAOM Facebook group</a>, where more than 1,000 PAs and students share questions and cases.</p>
            <p>For conference registration questions, contact Focus Med through the conference website.</p>
          </div>
        </div>
      </section>
    </>
  );
}
