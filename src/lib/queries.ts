import "server-only";
import { db } from "./db";

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const upcomingEvents = (take?: number) =>
  db.event.findMany({ where: { startsAt: { gte: startOfToday() } }, orderBy: { startsAt: "asc" }, take });

export const publishedPosts = (take?: number) =>
  db.post.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() } }, orderBy: { publishedAt: "desc" }, take });

const live = () => ({ status: "PUBLISHED" as const, publishedAt: { lte: new Date() } });

/** One page of the News page: pinned posts first, then newest first. Searches titles and post text. */
export async function newsPage(q: string, page: number, size = 10) {
  const where = q
    ? { ...live(), OR: [{ title: { contains: q, mode: "insensitive" as const } }, { body: { contains: q, mode: "insensitive" as const } }, { author: { contains: q, mode: "insensitive" as const } }] }
    : live();
  const [total, posts] = await Promise.all([
    db.post.count({ where }),
    db.post.findMany({ where, orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }], skip: (page - 1) * size, take: size }),
  ]);
  return { total, posts, pages: Math.max(1, Math.ceil(total / size)) };
}

export const recordings = (topic?: string) =>
  db.recording.findMany({ where: topic ? { topic } : undefined, orderBy: [{ airedOn: "desc" }, { createdAt: "desc" }] });

export const resources = () => db.resource.findMany({ orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { title: "asc" }] });
