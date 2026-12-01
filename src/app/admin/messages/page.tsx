import { db } from "@/lib/db";
import { shortDate } from "@/lib/format";
import { SectionHead } from "@/components/ui";
import { markMessage } from "@/app/actions/admin";

export default async function Messages() {
  const msgs = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <>
      <SectionHead title="Messages" hint="Contact form messages. Each one is also emailed to the contact address in Site content." />
      <div className="stack">
        {msgs.map((m) => (
          <div className="panel stack" key={m.id} style={{ opacity: m.handled ? 0.6 : 1 }}>
            <div className="head" style={{ marginBottom: 0 }}>
              <div className="stack" style={{ gap: ".2rem" }}><strong>{m.name} · {m.topic}</strong><span className="hint" style={{ overflowWrap: "anywhere" }}>{m.email} · {shortDate(m.createdAt)}</span></div>
              <form action={markMessage}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="handled" value={m.handled ? "0" : "1"} /><button className="btn small ghost" type="submit">{m.handled ? "Mark as new" : "Mark handled"}</button></form>
            </div>
            <p className="post-body">{m.message}</p>
          </div>
        ))}
        {!msgs.length && <p className="hint">No messages yet.</p>}
      </div>
    </>
  );
}
