"use server";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { appUrl, sendEmail } from "@/lib/email";

export type FormState = { ok?: string; err?: string };

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/members");

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  // One field takes either an email address or a username (such as the shared admin login).
  const id = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = !id ? null : id.includes("@") ? await db.user.findUnique({ where: { email: id } }) : await db.user.findUnique({ where: { username: id } });
  const ok = await verifyPassword(password, user?.passwordHash);
  if (!user || !ok) {
    await new Promise((r) => setTimeout(r, 400));
    if (user && !user.passwordHash) return { err: "Your account doesn't have a password yet. Use “Set or reset your password” below." };
    return { err: "That username or email and password don't match. Try again or reset your password." };
  }
  await createSession(user.id);
  await logActivity(user.id, "signin", "Signed in");
  redirect(user.role === "ADMIN" && !fd.get("next") ? "/admin" : safeNext(fd.get("next")));
}

export async function logout() {
  destroySession();
  redirect("/");
}

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return { err: "Enter a valid email address." };
  const user = await db.user.findUnique({ where: { email } });
  if (user) {
    const token = crypto.randomBytes(32).toString("base64url");
    await db.passwordResetToken.create({
      data: { userId: user.id, tokenHash: crypto.createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    await sendEmail({
      to: user.email,
      subject: "Set your PAOM password",
      text: `Hi ${user.name.split(" ")[0]},\n\nUse this link to set your PAOM password. It works for one hour.\n\n${appUrl()}/reset-password/${token}\n\nIf you didn't ask for this, you can ignore this email.\n\nPAs in Obesity Medicine`,
    });
  }
  return { ok: "If that email belongs to a PAOM account, a link to set your password is on its way." };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get("token") ?? "");
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 8) return { err: "Your password needs at least 8 characters." };
  const row = await db.passwordResetToken.findUnique({ where: { tokenHash: crypto.createHash("sha256").update(token).digest("hex") } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return { err: "This link has expired. Request a new one." };
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(pw) } }),
    db.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
  ]);
  await createSession(row.userId);
  redirect("/members");
}
