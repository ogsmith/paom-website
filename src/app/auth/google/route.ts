import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appUrl } from "@/lib/email";
import { googleEnabled } from "@/lib/google";

/** Starts Google sign-in (OAuth 2.0 authorization code flow with PKCE). */
export async function GET(req: Request) {
  if (!googleEnabled()) return NextResponse.redirect(new URL("/login?err=google", req.url));
  const next = new URL(req.url).searchParams.get("next") ?? "";
  const state = crypto.randomBytes(24).toString("base64url");
  const verifier = crypto.randomBytes(48).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${appUrl()}/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  res.cookies.set("g_state", state, opts);
  res.cookies.set("g_verifier", verifier, opts);
  res.cookies.set("g_next", next.startsWith("/") && !next.startsWith("//") ? next : "", opts);
  return res;
}
