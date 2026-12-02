import "server-only";
import { del } from "@vercel/blob";

/** Video uploads need a Vercel Blob store connected to the project (it sets BLOB_READ_WRITE_TOKEN). */
export const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"];
export const MAX_VIDEO_BYTES = 5 * 1024 ** 3; // 5 GB

/** Only accept URLs from this project's Blob store, never an arbitrary link. */
export const isBlobUrl = (v: string) => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/videos\/[^?#\s]+$/i.test(v);

/** Delete an uploaded video. Failures are logged, not thrown, so a save never breaks on cleanup. */
export async function deleteVideo(url: string | null | undefined) {
  if (!url || !blobEnabled() || !isBlobUrl(url)) return;
  try {
    await del(url);
  } catch (e) {
    console.error("[blob] delete failed", e);
  }
}
