import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { longDate } from "@/lib/format";

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await db.post.findUnique({ where: { slug: params.slug } });
  const user = await getCurrentUser();
  if (!post || (post.status !== "PUBLISHED" && user?.role !== "ADMIN")) notFound();
  return (
    <>
      <section className="band">
        <div className="wrap stack">
          <div className="eyebrow">News{post.status !== "PUBLISHED" ? " · Draft preview" : ""}</div>
          <h1>{post.title}</h1>
          <p className="lede">{longDate(post.publishedAt)}{post.author ? ` · Posted by ${post.author}` : ""}</p>
        </div>
      </section>
      <section>
        <div className="wrap prose">
          {post.imageId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="post-hero" src={`/media/${post.imageId}`} alt={post.imageAlt ?? ""} />
          )}
          <div className="post-body">{post.body}</div>
          <p><Link href="/news">All news</Link></p>
        </div>
      </section>
    </>
  );
}
