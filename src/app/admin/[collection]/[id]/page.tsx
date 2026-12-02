import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { COLLECTIONS } from "@/lib/collections";
import { isoDate } from "@/lib/format";
import { Flash, SectionHead } from "@/components/ui";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteItem, emailMembersNow, saveItem } from "@/app/actions/admin";
import { shortDate } from "@/lib/format";
import { emailEnabled } from "@/lib/email";
import { blobEnabled } from "@/lib/blob";
import { VideoUpload } from "@/components/VideoUpload";

export default async function EditItem({ params, searchParams }: { params: { collection: string; id: string }; searchParams: { err?: string; sent?: string } }) {
  const col = COLLECTIONS[params.collection];
  if (!col) notFound();
  const isNew = params.id === "new";
  const item: Record<string, unknown> | null = isNew ? {} : await (db as any)[col.model].findUnique({ where: { id: params.id } });
  if (!item) notFound();
  const val = (name: string, type: string) => {
    const v = item[name];
    if (type === "date") return v instanceof Date ? isoDate(v) : isNew && name !== "airedOn" ? isoDate(new Date()) : "";
    return v == null ? "" : String(v);
  };
  return (
    <>
      <Link href={`/admin/${col.key}`} className="hint">← {col.title}</Link>
      <SectionHead title={`${isNew ? "New" : "Edit"} ${col.singular}`} />
      <Flash err={searchParams.err} ok={searchParams.sent ? `Emailed to ${searchParams.sent} member${searchParams.sent === "1" ? "" : "s"}.` : null} />
      {(col.key === "posts" || col.key === "events") && !isNew && (
        <p className="hint" style={{ marginTop: ".6rem" }}>
          {item.emailedAt ? `Emailed to members on ${shortDate(item.emailedAt as Date)}.` : item.emailMembers ? (col.key === "posts" ? "Members will be emailed when this post is published." : "Members will be emailed when this is saved.") : "Members won't be emailed about this automatically."}
          {!emailEnabled() && " Email isn't connected yet (RESEND_API_KEY), so emails are only logged."}
        </p>
      )}
      <form className="panel" action={saveItem} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="_collection" value={col.key} />
        {!isNew && <input type="hidden" name="_id" value={params.id} />}
        <div className="fields">
          {col.fields.map((f) => {
            const id = `f-${f.name}`;
            const style = f.wide || f.type === "textarea" ? { gridColumn: "1/-1" } : undefined;
            if (f.type === "image") {
              const imageId = item.imageId as string | null | undefined;
              return (
                <div key={f.name} className="stack" style={{ ...style, gap: ".5rem" }}>
                  <label htmlFor={id}>{f.label}<input id={id} name={f.name} type="file" accept="image/jpeg,image/png,image/gif,image/webp" />{f.hint && <span className="hint">{f.hint}</span>}</label>
                  {imageId && (
                    <div className="formrow">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/media/${imageId}`} alt={String(item.imageAlt ?? item.name ?? "")} style={{ width: 200, borderRadius: 8 }} />
                      <label className="inline" htmlFor={`${id}-remove`}><input type="checkbox" id={`${id}-remove`} name={`${f.name}_remove`} /> Remove this image</label>
                    </div>
                  )}
                </div>
              );
            }
            if (f.type === "video")
              return <VideoUpload key={f.name} name={f.name} current={(item[f.name] as string | null) ?? null} enabled={blobEnabled()} hint={f.hint} />;
            if (f.type === "checkbox")
              return <label key={f.name} className="inline" htmlFor={id} style={style}><input type="checkbox" id={id} name={f.name} defaultChecked={isNew ? f.name === "emailMembers" : !!item[f.name]} /> {f.label}</label>;
            const ctl =
              f.type === "textarea" ? <textarea id={id} name={f.name} defaultValue={val(f.name, f.type)} required={f.required} style={{ minHeight: f.name === "body" ? 260 : 130 }} />
              : f.type === "select" ? <select id={id} name={f.name} defaultValue={val(f.name, f.type) || f.options![0]}>{f.options!.map((o) => <option key={o} value={o}>{o.charAt(0) + o.slice(1).toLowerCase()}</option>)}</select>
              : <input id={id} name={f.name} type={f.type} defaultValue={val(f.name, f.type)} required={f.required} />;
            return <label key={f.name} htmlFor={id} style={style}>{f.label}{ctl}{f.hint && <span className="hint">{f.hint}</span>}</label>;
          })}
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <button className="btn" type="submit">Save {col.singular}</button>
          <Link className="btn ghost" href={`/admin/${col.key}`}>Cancel</Link>
          {col.key === "posts" && !isNew && <Link className="btn ghost" href={`/news/${String(item.slug)}`} target="_blank">Preview</Link>}
        </div>
      </form>
      {!isNew && (
        <div className="formrow" style={{ marginTop: "1rem" }}>
          {(col.key === "posts" ? item.status === "PUBLISHED" : col.key === "events") && (
            <form action={emailMembersNow}><input type="hidden" name="_collection" value={col.key} /><input type="hidden" name="_id" value={params.id} /><ConfirmButton label={item.emailedAt ? "Email members again" : "Email members now"} confirm="Send to all current members now" /></form>
          )}
          <form action={deleteItem}><input type="hidden" name="_collection" value={col.key} /><input type="hidden" name="_id" value={params.id} /><ConfirmButton label={`Delete ${col.singular}`} confirm="Confirm delete" /></form>
        </div>
      )}
    </>
  );
}
