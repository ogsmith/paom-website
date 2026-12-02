import "server-only";
import type { Event, Post } from "@prisma/client";
import { db } from "./db";
import { appUrl, emailHtml, sendBulk } from "./email";
import { longDate } from "./format";

const FOOTER = () =>
  `You're receiving this because you're a PAOM member and have member announcements turned on. <a href="${appUrl()}/members/account" style="color:#0a6566">Change email settings</a>.`;

/** Current members who want announcements. */
async function recipients() {
  const rows = await db.user.findMany({
    where: { newsOptIn: true, membership: { status: { in: ["ACTIVE", "PAST_DUE"] }, expiresAt: { gt: new Date() } } },
    select: { email: true },
  });
  return rows.map((r) => r.email);
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Claims the item by setting emailedAt first, so two saves or a save plus the cron
 * can never email members twice. Returns the number of members emailed.
 */
async function claim(model: "post" | "event", id: string) {
  const res =
    model === "post"
      ? await db.post.updateMany({ where: { id, emailedAt: null }, data: { emailedAt: new Date() } })
      : await db.event.updateMany({ where: { id, emailedAt: null }, data: { emailedAt: new Date() } });
  return res.count === 1;
}

export async function announcePost(post: Post, opts: { force?: boolean } = {}) {
  const ready = post.status === "PUBLISHED" && post.publishedAt <= new Date();
  if (!ready) return 0;
  if (!opts.force && (!post.emailMembers || post.emailedAt || !(await claim("post", post.id)))) return 0;
  if (opts.force) await db.post.update({ where: { id: post.id }, data: { emailedAt: new Date() } });
  const to = await recipients();
  if (!to.length) return 0;
  const url = `${appUrl()}/news/${post.slug}`;
  const { sent } = await sendBulk(to, {
    subject: `PAOM: ${post.title}`,
    text: `${post.title}\n\n${post.body}\n\nRead on the website: ${url}\n\nChange email settings: ${appUrl()}/members/account`,
    html: emailHtml({
      eyebrow: "PAOM news",
      title: post.title,
      body: post.body,
      imageUrl: post.imageId ? `${appUrl()}/media/${post.imageId}` : null,
      imageAlt: post.imageAlt,
      cta: { label: "Read on the website", url },
      footer: FOOTER(),
    }),
  });
  return sent;
}

export async function announceEvent(event: Event, opts: { force?: boolean } = {}) {
  if (event.startsAt < startOfToday()) return 0;
  if (!opts.force && (!event.emailMembers || event.emailedAt || !(await claim("event", event.id)))) return 0;
  if (opts.force) await db.event.update({ where: { id: event.id }, data: { emailedAt: new Date() } });
  const to = await recipients();
  if (!to.length) return 0;
  const when = `${longDate(event.startsAt)}${event.timeLabel ? `, ${event.timeLabel}` : ""}`;
  const details = [when, event.speaker ? `Speaker: ${event.speaker}` : "", event.topic ? `Topic: ${event.topic}` : ""].filter(Boolean).join("\n");
  const body = `New live webinar for PAOM members.\n\n${details}\n\nYour join link is in the member area.`;
  const { sent } = await sendBulk(to, {
    subject: `New PAOM webinar: ${event.title}`,
    text: `${event.title}\n\n${body}\n\n${appUrl()}/members\n\nChange email settings: ${appUrl()}/members/account`,
    html: emailHtml({ eyebrow: "Live webinar", title: event.title, body, cta: { label: "Get the join link", url: `${appUrl()}/members` }, footer: FOOTER() }),
  });
  return sent;
}

/** Called by the daily cron: sends posts scheduled for a future date once that date arrives. */
export async function sendDueAnnouncements() {
  const posts = await db.post.findMany({ where: { status: "PUBLISHED", emailMembers: true, emailedAt: null, publishedAt: { lte: new Date() } } });
  let sent = 0;
  for (const p of posts) sent += await announcePost(p);
  const events = await db.event.findMany({ where: { emailMembers: true, emailedAt: null, startsAt: { gte: startOfToday() } } });
  for (const e of events) sent += await announceEvent(e);
  return { posts: posts.length, events: events.length, sent };
}
