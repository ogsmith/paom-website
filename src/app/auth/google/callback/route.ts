import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/email";
import { createSession, hasAccess } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { googleEnabled } from "@/lib/google";

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export async function GET(req: Request) {
  const url = new URL(req.url);
  const fail = (why: string) => NextResponse.redirect(new URL(`/login?err=${why}`, req.url));
  const jar = cookies();
  const state = jar.get("g_state")?.value;
  const verifier = jar.get("g_verifier")?.value;
  const next = jar.get("g_next")?.value || "";
  jar.delete("g_state");
  jar.delete("g_verifier");
  jar.delete("g_next");

  if (!googleEnabled()) return fail("google");
  if (url.searchParams.get("error")) return fail("google-canceled");
  const code = url.searchParams.get("code");
  if (!code || !state || !verifier || url.searchParams.get("state") !== state) return fail("google");

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${appUrl()}/auth/google/callback`,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!tokenRes.ok) return fail("google");
  const { id_token } = (await tokenRes.json()) as { id_token?: string };
  if (!id_token) return fail("google");

  let claims: { sub: string; email?: string; email_verified?: boolean; name?: string };
  try {
    const { payload } = await jwtVerify(id_token, JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: process.env.GOOGLE_CLIENT_ID!,
    });
    claims = payload as typeof claims;
  } catch {
    return fail("google");
  }
  if (!claims.email || !claims.email_verified) return fail("google-unverified");
  const email = claims.email.toLowerCase();

  // Match by Google account first, then by verified email (links MyPA imports and password accounts).
  let user = await db.user.findUnique({ where: { googleId: claims.sub }, include: { membership: true } });
  if (!user) {
    const byEmail = await db.user.findUnique({ where: { email } });
    user = byEmail
      ? await db.user.update({ where: { id: byEmail.id }, data: { googleId: claims.sub }, include: { membership: true } })
      : await db.user.create({ data: { email, name: claims.name || email.split("@")[0], googleId: claims.sub }, include: { membership: true } });
  }
  await createSession(user.id);
  await logActivity(user.id, "signin", "Signed in with Google");

  const dest = user.role === "ADMIN" ? next || "/admin" : !hasAccess(user.membership) ? "/join" : next || "/members";
  return NextResponse.redirect(new URL(dest, appUrl()));
}
