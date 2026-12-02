"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { COLLECTIONS } from "@/lib/collections";
import { logActivity } from "@/lib/activity";
import { addYear, longDate, parseDay, slugify } from "@/lib/format";
import { appUrl, sendEmail } from "@/lib/email";
import { saveUpload } from "@/lib/images";
import { announceEvent, announcePost } from "@/lib/announce";
import { DEFAULT_SITE } from "@/lib/content";
import { pageDef } from "@/lib/pagetext";
import { deleteVideo, isBlobUrl } from "@/lib/blob";

const model = (name: string) => (db as any)[name];

/** Remove an uploaded image once nothing points at it any more. */
async function deleteUnusedImage(id: string) {
  await db.image.deleteMany({ where: { id, posts: { none: {} }, board: { none: {} }, siteHero: { none: {} } } });
}

export async function saveItem(fd: FormData) {
  await requireAdmin();
  const col = COLLECTIONS[String(fd.get("_collection"))];
  if (!col) redirect("/admin");
  const id = String(fd.get("_id") ?? "");
  const data: Record<string, unknown> = {};
  let oldImageId: string | null = null;
  let oldVideo: string | null = null;
  for (const f of col.fields) {
    const raw = fd.get(f.name);
    if (f.type === "video") {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (v && !isBlobUrl(v)) redirect(`/admin/${col.key}/${id || "new"}?err=${encodeURIComponent("That video upload didn't finish. Upload it again.")}`);
      const current: Record<string, string | null> | null = id ? await model(col.model).findUnique({ where: { id }, select: { [f.name]: true } }) : null;
      if ((current?.[f.name] ?? null) !== (v || null)) oldVideo = current?.[f.name] ?? null;
      data[f.name] = v || null;
      continue;
    }
    if (f.type === "image") {
      const current: { imageId: string | null } | null = id ? await model(col.model).findUnique({ where: { id }, select: { imageId: true } }) : null;
      if (raw instanceof File && raw.size > 0) {
        const up = await saveUpload(raw);
        if (up.err) redirect(`/admin/${col.key}/${id || "new"}?err=${encodeURIComponent(up.err)}`);
        data.imageId = up.id;
        oldImageId = current?.imageId ?? null;
      } else if (fd.get(`${f.name}_remove`) === "on") {
        data.imageId = null;
        oldImageId = current?.imageId ?? null;
      }
      continue;
    }
    const v = typeof raw === "string" ? raw.trim() : "";
    if (f.type === "checkbox") data[f.name] = raw === "on";
    else if (f.type === "date") data[f.name] = parseDay(v);
    else if (f.type === "number") data[f.name] = v ? parseInt(v, 10) || 0 : 0;
    else if (f.type === "url") {
      if (v && !/^https?:\/\//i.test(v)) redirect(`/admin/${col.key}/${id || "new"}?err=${encodeURIComponent(`${f.label} must start with https://`)}`);
      data[f.name] = v || null;
    } else data[f.name] = v || null;
    if (f.required && (data[f.name] === null || data[f.name] === "")) {
      redirect(`/admin/${col.key}/${id || "new"}?err=${encodeURIComponent(`${f.label} is required.`)}`);
    }
  }
  if (col.key === "posts") {
    let slug = slugify(String(data.title));
    const clash = await db.post.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
    if (clash) slug = `${slug}-${Date.now().toString(36)}`;
    data.slug = id ? undefined : slug;
  }
  const saved = id ? await model(col.model).update({ where: { id }, data }) : await model(col.model).create({ data });
  if (oldImageId) await deleteUnusedImage(oldImageId);
  if (oldVideo) await deleteVideo(oldVideo);
  revalidatePath("/", "layout");
  // Email members the first time a post is published (or an event is added), if the box is ticked.
  const emailed = col.key === "posts" ? await announcePost(saved) : col.key === "events" ? await announceEvent(saved) : 0;
  redirect(`/admin/${col.key}?saved=${encodeURIComponent(String(saved.title ?? saved.name ?? ""))}${emailed ? `&emailed=${emailed}` : ""}`);
}

export async function deleteItem(fd: FormData) {
  await requireAdmin();
  const col = COLLECTIONS[String(fd.get("_collection"))];
  if (!col) redirect("/admin");
  const removed = await model(col.model).delete({ where: { id: String(fd.get("_id")) } });
  if (removed.imageId) await deleteUnusedImage(removed.imageId);
  if (removed.videoFile) await deleteVideo(removed.videoFile);
  revalidatePath("/", "layout");
  redirect(`/admin/${col.key}?deleted=1`);
}

/** Manual send or re-send from the edit page. */
export async function emailMembersNow(fd: FormData) {
  await requireAdmin();
  const key = String(fd.get("_collection"));
  const id = String(fd.get("_id"));
  let sent = 0;
  if (key === "posts") {
    const post = await db.post.findUnique({ where: { id } });
    if (post) sent = await announcePost(post, { force: true });
  } else if (key === "events") {
    const ev = await db.event.findUnique({ where: { id } });
    if (ev) sent = await announceEvent(ev, { force: true });
  }
  redirect(`/admin/${key}/${id}?sent=${sent}`);
}

const link = (name: string) =>
  z.string().trim().max(500).default("").refine((v) => !v || /^https:\/\//i.test(v), `${name} link must start with https://`);

const siteSchema = z.object({
  dues: z.coerce.number().min(0).max(10000),
  contactEmail: z.string().trim().email(),
  conferenceUrl: z.string().trim().max(500).refine((v) => !v || /^https?:\/\//i.test(v), "Conference link must start with https://"),
  facebookUrl: link("Facebook"),
  instagramUrl: link("Instagram"),
  linkedinUrl: link("LinkedIn"),
});

export async function saveSite(fd: FormData) {
  await requireAdmin();
  const p = siteSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`/admin/content?err=${encodeURIComponent(p.error.issues[0]?.message ?? "Check the form.")}`);
  const { dues, conferenceUrl, contactEmail, facebookUrl, instagramUrl, linkedinUrl } = p.data;
  const data = {
    contactEmail, duesCents: Math.round(dues * 100), conferenceUrl: conferenceUrl || null,
    facebookUrl: facebookUrl || null, instagramUrl: instagramUrl || null, linkedinUrl: linkedinUrl || null,
  };
  await db.siteContent.upsert({
    where: { id: 1 },
    create: { id: 1, heroTitle: DEFAULT_SITE.heroTitle, heroText: DEFAULT_SITE.heroText, aboutMission: DEFAULT_SITE.aboutMission, ...data },
    update: data,
  });
  revalidatePath("/", "layout");
  redirect("/admin/content?saved=1");
}

/** Home page photo (shown behind the home page headline and at the top of the Board page). */
export async function saveHeroPhoto(fd: FormData) {
  const admin = await requireAdmin();
  const back = (q: string) => redirect(`/admin/content?${q}#photo`);
  const current = await db.siteContent.findUnique({ where: { id: 1 }, select: { heroImageId: true } });
  const file = fd.get("photo");
  const alt = String(fd.get("alt") ?? "").trim().slice(0, 300) || null;
  let imageId = current?.heroImageId ?? null;
  if (file instanceof File && file.size > 0) {
    const up = await saveUpload(file);
    if (up.err) back(`err=${encodeURIComponent(up.err)}`);
    imageId = up.id!;
  } else if (fd.get("remove") === "on") imageId = null;
  await db.siteContent.upsert({
    where: { id: 1 },
    create: { id: 1, ...DEFAULT_SITE, heroImageId: imageId, heroImageAlt: alt },
    update: { heroImageId: imageId, heroImageAlt: alt },
  });
  if (current?.heroImageId && current.heroImageId !== imageId) await deleteUnusedImage(current.heroImageId);
  await logActivity(admin.id, "admin", imageId ? "Updated the home page photo" : "Removed the home page photo");
  revalidatePath("/", "layout");
  back("photo=1");
}

/** Save one page's text. A blank field, or one matching the default, goes back to the default text. */
export async function savePageText(fd: FormData) {
  const admin = await requireAdmin();
  const page = pageDef(String(fd.get("_page")));
  if (!page) redirect("/admin/content");
  const ops: Prisma.PrismaPromise<unknown>[] = [];
  for (const f of page.fields) {
    const key = `${page.id}.${f.key}`;
    const raw = String(fd.get(f.key) ?? "").replace(/\r\n/g, "\n").trim();
    const value = f.type === "line" ? raw.replace(/\s*\n\s*/g, " ") : raw;
    if (value.length > 5000) redirect(`/admin/content/${page.id}?err=${encodeURIComponent(`${f.label} is too long.`)}`);
    ops.push(
      !value || value === f.default
        ? db.pageText.deleteMany({ where: { key } })
        : db.pageText.upsert({ where: { key }, create: { key, value }, update: { value } }),
    );
  }
  await db.$transaction(ops);
  await logActivity(admin.id, "admin", `Edited page text: ${page.label}`);
  revalidatePath("/", "layout");
  redirect(`/admin/content/${page.id}?saved=1`);
}

async function memberOrBack(fd: FormData) {
  const admin = await requireAdmin();
  const id = String(fd.get("userId"));
  const user = await db.user.findUnique({ where: { id }, include: { membership: true } });
  if (!user) redirect("/admin/members");
  return { admin, user };
}

export async function extendMembership(fd: FormData) {
  const { admin, user } = await memberOrBack(fd);
  const now = new Date();
  const base = user.membership?.expiresAt && user.membership.expiresAt > now ? user.membership.expiresAt : now;
  const expiresAt = addYear(base);
  await db.membership.upsert({
    where: { userId: user.id },
    create: { userId: user.id, amountCents: 0, status: "ACTIVE", startedAt: now, expiresAt, autoRenew: false, source: "admin" },
    update: { status: "ACTIVE", expiresAt, startedAt: user.membership?.startedAt ?? now },
  });
  await logActivity(user.id, "admin", `Membership extended to ${longDate(expiresAt)} by ${admin.name}`);
  redirect(`/admin/members/${user.id}?saved=1`);
}

export async function setExpiry(fd: FormData) {
  const { admin, user } = await memberOrBack(fd);
  const d = parseDay(String(fd.get("expiresAt") ?? ""));
  if (!d) redirect(`/admin/members/${user.id}?err=${encodeURIComponent("Pick a date.")}`);
  await db.membership.upsert({
    where: { userId: user.id },
    create: { userId: user.id, amountCents: 0, status: "ACTIVE", startedAt: new Date(), expiresAt: d, autoRenew: false, source: "admin" },
    update: { expiresAt: d, status: d > new Date() ? "ACTIVE" : "LAPSED" },
  });
  await logActivity(user.id, "admin", `Expiry set to ${longDate(d)} by ${admin.name}`);
  redirect(`/admin/members/${user.id}?saved=1`);
}

export async function setRole(fd: FormData) {
  const { admin, user } = await memberOrBack(fd);
  const role = fd.get("role") === "ADMIN" ? "ADMIN" : "MEMBER";
  if (user.id === admin.id && role !== "ADMIN") redirect(`/admin/members/${user.id}?err=${encodeURIComponent("You can't remove your own admin access.")}`);
  await db.user.update({ where: { id: user.id }, data: { role } });
  await logActivity(user.id, "admin", `Role set to ${role.toLowerCase()} by ${admin.name}`);
  redirect(`/admin/members/${user.id}?saved=1`);
}

export async function sendReminder(fd: FormData) {
  const { admin, user } = await memberOrBack(fd);
  const exp = user.membership?.expiresAt;
  await sendEmail({
    to: user.email,
    subject: "Your PAOM membership renewal",
    text: `Hi ${user.name.split(" ")[0]},\n\n${exp ? `Your PAOM membership ${exp > new Date() ? "runs through" : "ended on"} ${longDate(exp)}.` : "Your PAOM membership isn't active yet."} Renew in a minute here: ${appUrl()}/members/account\n\nThank you for being part of PAOM.\n\nPAs in Obesity Medicine`,
  });
  await logActivity(user.id, "reminder", `Renewal reminder sent by ${admin.name}`);
  redirect(`/admin/members/${user.id}?saved=1`);
}

const addSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email(),
  expiresAt: z.string().optional(),
  credential: z.string().trim().max(60).optional(),
  state: z.string().trim().max(40).optional(),
});

export async function addMember(fd: FormData) {
  const admin = await requireAdmin();
  const p = addSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`/admin/members/new?err=${encodeURIComponent("Add a name and a valid email.")}`);
  if (await db.user.findUnique({ where: { email: p.data.email } })) redirect(`/admin/members/new?err=${encodeURIComponent("A member with that email already exists.")}`);
  const expiresAt = parseDay(p.data.expiresAt ?? "") ?? addYear(new Date());
  const data: Prisma.UserCreateInput = {
    email: p.data.email, name: p.data.name, credential: p.data.credential || null, state: p.data.state || null,
    membership: { create: { amountCents: 0, status: expiresAt > new Date() ? "ACTIVE" : "LAPSED", startedAt: new Date(), expiresAt, autoRenew: false, source: "admin" } },
  };
  const user = await db.user.create({ data });
  await logActivity(user.id, "admin", `Added by ${admin.name}`);
  redirect(`/admin/members/${user.id}?saved=1`);
}

export async function markMessage(fd: FormData) {
  await requireAdmin();
  await db.contactMessage.update({ where: { id: String(fd.get("id")) }, data: { handled: fd.get("handled") === "1" } });
  redirect("/admin/messages");
}
