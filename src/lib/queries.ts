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

export const recordings = (topic?: string) =>
  db.recording.findMany({ where: topic ? { topic } : undefined, orderBy: [{ airedOn: "desc" }, { createdAt: "desc" }] });

export const resources = () => db.resource.findMany({ orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { title: "asc" }] });
