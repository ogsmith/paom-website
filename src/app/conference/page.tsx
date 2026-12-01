import { getSite } from "@/lib/content";
import { Hero } from "@/components/ui";

export const metadata = { title: "Annual Conference" };

export default async function Conference() {
  const site = await getSite();
  return (
    <>
      <Hero eyebrow="Annual conference" title="PAOM Annual Conference" lede="Obesity medicine education built for PAs, with CME and time with colleagues from across the country." />
      <section>
        <div className="wrap split">
          <div className="prose">
            <h2>Registration is on the conference site</h2>
            <p>The PAOM Annual Conference is organized with our partner Focus Med. Registration, the agenda, speakers, hotel blocks, and CME details are on the conference website.</p>
            <div className="actions">
              {site.conferenceUrl ? (
                <a className="btn" href={site.conferenceUrl} target="_blank" rel="noopener noreferrer">Go to the conference site</a>
              ) : (
                <p className="hint">The conference site link will be posted here soon.</p>
              )}
            </div>
          </div>
          <div className="panel stack">
            <h3>Our first conference</h3>
            <dl className="kv"><dt>Attendees</dt><dd>190</dd><dt>Partner</dt><dd>Focus Med</dd></dl>
          </div>
        </div>
      </section>
    </>
  );
}
