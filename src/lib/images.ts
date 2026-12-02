import "server-only";
import { db } from "./db";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const TYPES: Record<string, number[]> = {
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47],
  "image/gif": [0x47, 0x49, 0x46, 0x38],
  "image/webp": [0x52, 0x49, 0x46, 0x46], // "RIFF"; WEBP marker checked below
};

/** Validates by file signature (not just the browser-reported type) and stores the image. */
export async function saveUpload(file: File): Promise<{ id?: string; err?: string }> {
  if (file.size > MAX_IMAGE_BYTES) return { err: "That image is over 4 MB. Resize it and try again." };
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = Object.keys(TYPES).find((t) => TYPES[t].every((b, i) => buf[i] === b) && (t !== "image/webp" || buf.subarray(8, 12).toString() === "WEBP"));
  if (!mime) return { err: "Upload a JPG, PNG, GIF, or WebP image." };
  const img = await db.image.create({ data: { mime, size: buf.length, data: buf } });
  return { id: img.id };
}
