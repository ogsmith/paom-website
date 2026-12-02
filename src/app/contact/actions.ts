"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSite } from "@/lib/content";
import { sendEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  topic: z.string().trim().max(60),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactState = { ok?: string; err?: string };

export async function sendContact(_: ContactState, fd: FormData): Promise<ContactState> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { err: "Add your name, a valid email, and a message." };
  const { website: _hp, ...data } = parsed.data;
  await db.contactMessage.create({ data });
  const site = await getSite();
  await sendEmail({
    to: site.contactEmail,
    subject: `Website message: ${data.topic}`,
    text: `From: ${data.name} <${data.email}>\nTopic: ${data.topic}\n\n${data.message}`,
  });
  return { ok: "Thanks. Your message was sent to the PAOM team." };
}
