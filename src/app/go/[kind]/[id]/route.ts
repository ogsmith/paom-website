import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, hasAccess } from "@/lib/session";
import { logActivity } from "@/lib/activity";

/** Members-only redirect that records what was opened, so admins see member activity. */
export async function GET(req: Request, { params }: { params: { kind: string; id: string } }) {
  const user = await getCurrentUser();
  const member = !!user && (user.role === "ADMIN" || hasAccess(user.membership));
  const login = (next: string) => NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next)}`, req.url));

  if (params.kind === "recording") {
    if (!member) return login("/members/recordings");
    const r = await db.recording.findUnique({ where: { id: params.id } });
    if (!r?.videoUrl) return NextResponse.redirect(new URL("/members/recordings", req.url));
    await logActivity(user!.id, "watch", `Watched: ${r.title}`);
    return NextResponse.redirect(r.videoUrl);
  }
  if (params.kind === "live") {
    if (!member) return login("/members");
    const e = await db.event.findUnique({ where: { id: params.id } });
    if (!e?.joinUrl) return NextResponse.redirect(new URL("/members", req.url));
    await logActivity(user!.id, "live", `Joined live: ${e.title}`);
    return NextResponse.redirect(e.joinUrl);
  }
  if (params.kind === "resource") {
    const r = await db.resource.findUnique({ where: { id: params.id } });
    if (!r?.url) return NextResponse.redirect(new URL("/education#resources", req.url));
    if (r.membersOnly && !member) return login("/members/resources");
    if (user) await logActivity(user.id, "resource", `Opened: ${r.title}`);
    return NextResponse.redirect(r.url);
  }
  return NextResponse.redirect(new URL("/", req.url));
}
