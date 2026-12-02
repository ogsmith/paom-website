import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pageDef } from "@/lib/pagetext";
import { Flash, SectionHead } from "@/components/ui";
import { savePageText } from "@/app/actions/admin";

const TYPE_HINT = {
  line: "",
  text: "Leave a blank line between paragraphs. To add a link, write [link text](https://example.com).",
  list: "One bullet point per line.",
};

export default async function EditPage({ params, searchParams }: { params: { page: string }; searchParams: { saved?: string; err?: string } }) {
  const page = pageDef(params.page);
  if (!page) notFound();
  const rows = await db.pageText.findMany({ where: { key: { startsWith: `${page.id}.` } } });
  const saved = new Map(rows.map((r) => [r.key.slice(page.id.length + 1), r.value]));
  return (
    <>
      <Link href="/admin/content" className="hint">← Pages</Link>
      <SectionHead
        title={page.label}
        hint="Clear a box and save to bring back the original text."
        action={<Link className="btn small ghost" href={page.path} target="_blank">View page</Link>}
      />
      <Flash ok={searchParams.saved ? "Saved. The page now shows your changes." : null} err={searchParams.err} />
      <form className="panel" action={savePageText} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="_page" value={page.id} />
        {page.fields.map((f) => {
          const id = `p-${f.key}`;
          const value = saved.get(f.key) ?? f.default;
          const hint = [f.hint, TYPE_HINT[f.type]].filter(Boolean).join(" ");
          const lines = Math.min(12, Math.max(3, Math.ceil(value.length / 80) + value.split("\n").length));
          return (
            <label key={f.key} htmlFor={id}>
              <span>{f.label}{saved.has(f.key) && <span className="chip" style={{ marginLeft: ".5rem" }}>Edited</span>}</span>
              {f.type === "line"
                ? <input id={id} name={f.key} defaultValue={value} />
                : <textarea id={id} name={f.key} defaultValue={value} rows={lines} />}
              {hint && <span className="hint">{hint}</span>}
            </label>
          );
        })}
        <div className="actions" style={{ marginTop: 0 }}>
          <button className="btn" type="submit">Save {page.label}</button>
          <Link className="btn ghost" href="/admin/content">Cancel</Link>
        </div>
      </form>
    </>
  );
}
