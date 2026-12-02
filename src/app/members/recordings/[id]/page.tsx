import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { shortDate } from "@/lib/format";

export const metadata = { title: "Watch recording" };

/** Members-only player for an uploaded webinar video. Each visit is logged for the admin activity view. */
export default async function Watch({ params }: { params: { id: string } }) {
  const user = await requireMember(`/members/recordings/${params.id}`);
  const r = await db.recording.findUnique({ where: { id: params.id } });
  if (!r) notFound();
  if (!r.videoFile) redirect(r.videoUrl ? `/go/recording/${r.id}` : "/members/recordings");
  await logActivity(user.id, "watch", `Watched: ${r.title}`);
  return (
    <div className="stack watch" style={{ gap: "1rem" }}>
      <Link href="/members/recordings" className="hint">← Recorded webinars</Link>
      <div className="stack" style={{ gap: ".4rem" }}>
        <div className="meta"><span className="chip">{r.topic}</span> {r.airedOn ? `Aired ${shortDate(r.airedOn)}` : ""}{r.label ? ` · ${r.label}` : ""}</div>
        <h1 style={{ fontSize: "1.8rem", margin: 0 }}>{r.title}</h1>
      </div>
      <video src={r.videoFile} controls preload="metadata" playsInline controlsList="nodownload" />
      {r.description && <p className="post-body">{r.description}</p>}
    </div>
  );
}
