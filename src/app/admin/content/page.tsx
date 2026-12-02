import Link from "next/link";
import { getSite } from "@/lib/content";
import { PAGES } from "@/lib/pagetext";
import { db } from "@/lib/db";
import { Flash, SectionHead } from "@/components/ui";
import { saveHeroPhoto, saveSite } from "@/app/actions/admin";

export default async function Content({ searchParams }: { searchParams: { saved?: string; err?: string; photo?: string } }) {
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
        Board members, posts, events, recordings and resources have their own sections in the menu: <Link href="/admin/board">Board of Directors</Link>, <Link href="/admin/posts">News posts</Link>, <Link href="/admin/links">Obesity resources</Link>, <Link href="/admin/events">Live events</Link>, <Link href="/admin/recordings">Recorded webinars</Link>, <Link href="/admin/resources">Resources</Link>.
      </p>

      <div style={{ marginTop: "2.2rem" }} id="photo">
        <SectionHead title="Home page photo" hint="A wide photo, such as the board together, shown behind the headline at the top of the home page and on the Board page. Landscape works best, at least 1600 pixels wide." />
      </div>
      <form className="panel" action={saveHeroPhoto}>
        <div className="formrow" style={{ alignItems: "flex-start", gap: "1.2rem" }}>
          {s.heroImageId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/media/${s.heroImageId}`} alt={s.heroImageAlt ?? ""} style={{ width: 280, maxWidth: "100%", aspectRatio: "16/9", objectFit: "cover", borderRadius: 10 }} />
          ) : (
            <div className="hero-ph" aria-hidden="true">No photo yet</div>
          )}
          <div className="stack" style={{ flex: "1 1 260px", gap: ".8rem" }}>
            <label htmlFor="hp-photo">{s.heroImageId ? "Replace photo" : "Upload photo"}<input id="hp-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" /><span className="hint">JPG, PNG or WebP, up to 4 MB.</span></label>
            <label htmlFor="hp-alt">Photo description<input id="hp-alt" name="alt" defaultValue={s.heroImageAlt ?? ""} placeholder="For example: The 2026–2027 PAOM Board of Directors" /><span className="hint">One sentence for screen readers.</span></label>
            {s.heroImageId && <label className="inline" htmlFor="hp-remove"><input type="checkbox" id="hp-remove" name="remove" /> Remove the photo</label>}
          </div>
        </div>
        <Flash ok={searchParams.photo ? "Photo saved. It's on the home page now." : null} />
        <div className="actions" style={{ marginTop: 0 }}><button className="btn" type="submit">Save photo</button></div>
      </form>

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
