import Link from "next/link";
import { getSite } from "@/lib/content";
import { PAGES } from "@/lib/pagetext";
import { db } from "@/lib/db";
import { Flash, SectionHead } from "@/components/ui";
import { saveSite } from "@/app/actions/admin";

export default async function Content({ searchParams }: { searchParams: { saved?: string; err?: string } }) {
  const [s, edited] = await Promise.all([getSite(), db.pageText.findMany({ select: { key: true } })]);
  const count = (id: string) => edited.filter((r) => r.key.startsWith(`${id}.`)).length;
  return (
    <>
      <SectionHead title="Pages" hint="Edit the text on each page of the site. Changes show as soon as you save." />
      <div className="tablewrap" style={{ marginTop: "1rem" }}>
        <table>
          <thead><tr><th>Page</th><th>Address</th><th>Edited sections</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {PAGES.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.label}</strong></td>
                <td>{p.id === "footer" ? "Every page" : <Link href={p.path} target="_blank">{p.path}</Link>}</td>
                <td>{count(p.id) ? `${count(p.id)} of ${p.fields.length}` : "Original text"}</td>
                <td className="rowact"><Link className="btn small ghost" href={`/admin/content/${p.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint" style={{ marginTop: ".6rem" }}>
        Board members, posts, events, recordings and resources have their own sections in the menu: <Link href="/admin/board">Board of Directors</Link>, <Link href="/admin/posts">Posts</Link>, <Link href="/admin/events">Live events</Link>, <Link href="/admin/recordings">Recorded webinars</Link>, <Link href="/admin/resources">Resources</Link>.
      </p>

      <div style={{ marginTop: "2.2rem" }}>
        <SectionHead title="Settings" hint="Dues, contact email, the conference link and social media links." />
      </div>
      <form className="panel" action={saveSite} id="settings">
        <div className="fields">
          <label htmlFor="s-dues">Annual dues (USD)<input id="s-dues" name="dues" type="number" min="0" step="1" defaultValue={s.duesCents / 100} /><span className="hint">Applies to new joins and renewals. Existing auto-renewals keep their price.</span></label>
          <label htmlFor="s-contactEmail">Contact email<input id="s-contactEmail" name="contactEmail" type="email" defaultValue={s.contactEmail} required /><span className="hint">Shown on the Contact page. Contact form messages are sent here.</span></label>
          <label htmlFor="s-conferenceUrl" style={{ gridColumn: "1/-1" }}>Conference site link<input id="s-conferenceUrl" name="conferenceUrl" defaultValue={s.conferenceUrl ?? ""} placeholder="https://" /></label>
          <label htmlFor="s-facebookUrl">Facebook link<input id="s-facebookUrl" name="facebookUrl" defaultValue={s.facebookUrl ?? ""} placeholder="https://www.facebook.com/…" /></label>
          <label htmlFor="s-instagramUrl">Instagram link<input id="s-instagramUrl" name="instagramUrl" defaultValue={s.instagramUrl ?? ""} placeholder="https://www.instagram.com/…" /></label>
          <label htmlFor="s-linkedinUrl">LinkedIn link<input id="s-linkedinUrl" name="linkedinUrl" defaultValue={s.linkedinUrl ?? ""} placeholder="https://www.linkedin.com/…" /><span className="hint">Shown as icons in the footer and on the Contact page. Leave a box empty to hide that icon.</span></label>
        </div>
        <Flash ok={searchParams.saved ? "Saved. The public site now shows these changes." : null} err={searchParams.err} />
        <div className="actions" style={{ marginTop: 0 }}><button className="btn" type="submit">Save settings</button></div>
      </form>
    </>
  );
}
