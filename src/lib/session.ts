import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

const COOKIE = "paom_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return new TextEncoder().encode(s);
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string | null | undefined) {
  if (!hash) return false;
  return bcrypt.compare(pw, hash);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE);
}

async function sessionUserId(): Promise<string | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.uid === "string" ? payload.uid : null;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const uid = await sessionUserId();
  if (!uid) return null;
  return db.user.findUnique({ where: { id: uid }, include: { membership: true } });
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Signed-in user with a current membership (admins always pass). */
export async function requireMember(next = "/members") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.role !== "ADMIN" && !hasAccess(user.membership)) redirect("/members/account");
  return user;
}

/** Signed-in user, whether or not their membership is current. */
export async function requireUser(next = "/members") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

type MembershipLike = { status: string; expiresAt: Date | null } | null | undefined;

/** Members keep access until their paid-through date, even if auto-renew is off. */
export function hasAccess(m: MembershipLike) {
  if (!m || m.status === "PENDING") return false;
  return !!m.expiresAt && m.expiresAt.getTime() > Date.now();
}

export function memberStatusLabel(m: MembershipLike): "Active" | "Renewing soon" | "Lapsed" | "Payment due" | "Pending" | "None" {
  if (!m) return "None";
  if (m.status === "PENDING") return "Pending";
  if (m.status === "PAST_DUE") return "Payment due";
  if (!m.expiresAt || m.expiresAt.getTime() <= Date.now()) return "Lapsed";
  const days = (m.expiresAt.getTime() - Date.now()) / 864e5;
  return days <= 30 ? "Renewing soon" : "Active";
}
