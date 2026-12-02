import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getCurrentUser } from "@/lib/session";
import { blobEnabled, MAX_VIDEO_BYTES, VIDEO_TYPES } from "@/lib/blob";

/**
 * Hands the admin's browser a short-lived token so it can upload a video straight to Vercel Blob.
 * The file never passes through this server, so there's no request size limit. Admins only.
 */
export async function POST(req: Request) {
  if (!blobEnabled()) return NextResponse.json({ error: "Video storage isn't connected yet." }, { status: 503 });
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "Admins only." }, { status: 403 });
  try {
    const body = (await req.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("videos/")) throw new Error("Bad upload path.");
        return { allowedContentTypes: VIDEO_TYPES, maximumSizeInBytes: MAX_VIDEO_BYTES, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
