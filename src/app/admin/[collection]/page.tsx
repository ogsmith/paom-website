import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { COLLECTIONS } from "@/lib/collections";
import { shortDate } from "@/lib/format";
import { Flash, SectionHead } from "@/components/ui";

function cell(v: unknown, name: string) {
  if (v instanceof Date) return shortDate(v);
  if (name === "membersOnly") return v ? "Members only" : "Public";
  if (name === "pinned") return v ? <span className="chip lock">Pinned</span> : "";
  if (name === "status") return <span className={`chip ${v === "PUBLISHED" ? "live" : ""}`}>{v === "PUBLISHED" ? "Published" : "Draft"}</span>;
  return v == null ? "" : String(v);
}

export default async function CollectionList({ params, searchParams }: { params: { collection: string }; searchParams: { saved?: string; deleted?: string; emailed?: string } }) {
  const col = COLLECTIONS[params.collection];
  if (!col) notFound();
  const rows: Record<string, unknown>[] = await (db as any)[col.model].findMany({ orderBy: [col.orderBy, { createdAt: "desc" }], take: 500 });
  return (
    <>
      <SectionHead title={col.title} hint={col.hint} action={<Link className="btn small" href={`/admin/${col.key}/new`}>Add {col.singular}</Link>} />
      <Flash ok={searchParams.saved ? `Saved “${searchParams.saved}”.${searchParams.emailed ? ` Emailed to ${searchParams.emailed} member${searchParams.emailed === "1" ? "" : "s"}.` : ""}` : searchParams.deleted ? "Deleted." : null} />
      <div className="tablewrap" style={{ marginTop: "1rem" }}>
        <table>
          <thead><tr>{col.columns.map((c) => <th key={c.name}>{c.label}</th>)}<th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                {col.columns.map((c) => <td key={c.name}>{c.name === col.columns[1]?.name || c.name === "title" ? <strong>{cell(r[c.name], c.name)}</strong> : cell(r[c.name], c.name)}</td>)}
                <td className="rowact"><Link className="btn small ghost" href={`/admin/${col.key}/${r.id}`}>Edit</Link></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={col.columns.length + 1} className="hint">Nothing here yet. Add the first {col.singular}.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
