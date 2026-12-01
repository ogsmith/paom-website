import { getSite } from "@/lib/content";
import { Hero } from "@/components/ui";

export const metadata = { title: "About" };

export default async function About() {
  const site = await getSite();
  return (
    <>
      <Hero eyebrow="About PAOM" title="PAs in Obesity Medicine" lede="PAOM brings together physician assistants and associates who care for patients with obesity, so they can learn from each other and practice with confidence." />
      <section>
        <div className="wrap split">
          <div className="prose">
            <h2>Our mission</h2>
            <p>{site.aboutMission}</p>
            <p>PAOM began as a specialty group on the MyPA Network and grew into a community of more than a thousand PAs and students. Our first annual conference brought 190 attendees together.</p>
            <p>This website is our new home. Members can join and renew online, watch recorded webinars, and find current live event links in one place.</p>
          </div>
          <div className="panel stack">
            <h3>What we do</h3>
            <ul className="ticks">
              <li>Live webinars led by practicing clinicians</li>
              <li>A library of recorded sessions</li>
              <li>CE and clinic-ready resources</li>
              <li>An annual conference with our partner Focus Med</li>
              <li>A peer community for questions and case discussion</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
