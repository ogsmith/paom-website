import Link from "next/link";
import { getSite } from "@/lib/content";
import { Flash, SectionHead } from "@/components/ui";
import { saveSite } from "@/app/actions/admin";

export default async function Content({ searchParams }: { searchParams: { saved?: string; err?: string } }) {
  const s = await getSite();
  return (
    <>
      <SectionHead title="Site content" hint="Changes show on the public site as soon as you save." />
      <form className="panel" action={saveSite}>
        <label htmlFor="s-heroTitle">Home page headline<input id="s-heroTitle" name="heroTitle" defaultValue={s.heroTitle} required /></label>
        <label htmlFor="s-heroText">Home page intro<textarea id="s-heroText" name="heroText" defaultValue={s.heroText} required /></label>
        <label htmlFor="s-aboutMission">About page mission<textarea id="s-aboutMission" name="aboutMission" defaultValue={s.aboutMission} required /></label>
        <div className="fields">
          <label htmlFor="s-dues">Annual dues (USD)<input id="s-dues" name="dues" type="number" min="0" step="1" defaultValue={s.duesCents / 100} /><span className="hint">Applies to new joins and renewals. Existing auto-renewals keep their price.</span></label>
          <label htmlFor="s-contactEmail">Contact email<input id="s-contactEmail" name="contactEmail" type="email" defaultValue={s.contactEmail} required /><span className="hint">Contact form messages are sent here.</span></label>
          <label htmlFor="s-conferenceUrl" style={{ gridColumn: "1/-1" }}>Conference site link<input id="s-conferenceUrl" name="conferenceUrl" defaultValue={s.conferenceUrl ?? ""} placeholder="https://" /></label>
        </div>
        <Flash ok={searchParams.saved ? "Saved. The public site now shows these changes." : null} err={searchParams.err} />
        <div className="actions" style={{ marginTop: 0 }}><button className="btn" type="submit">Save changes</button><Link className="btn ghost" href="/">View site</Link></div>
      </form>
    </>
  );
}
