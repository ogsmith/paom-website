import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/** Serves uploaded images. IDs are unguessable and images never change, so cache them hard. */
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const img = await db.image.findUnique({ where: { id: params.id } });
  if (!img) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(img.data, {
    headers: {
      "Content-Type": img.mime,
      "Content-Length": String(img.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
