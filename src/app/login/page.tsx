import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { Hero } from "@/components/ui";
import { LoginForm } from "@/components/AuthForms";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { Flash } from "@/components/ui";
import { googleEnabled } from "@/lib/google";

const ERRORS: Record<string, string> = {
  google: "Google sign-in didn't work. Try again, or sign in with your email and password.",
  "google-canceled": "Google sign-in was canceled.",
  "google-unverified": "That Google account's email isn't verified. Use another account or sign in with email.",
};

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: { next?: string; err?: string } }) {
  if (await getCurrentUser()) redirect(searchParams.next?.startsWith("/") ? searchParams.next : "/members");
  return (
    <>
      <Hero eyebrow="Member area" title="Sign in" lede="Sign in to watch recorded webinars, get live webinar links, download resources, and manage your membership." />
      <section>
        <div className="wrap stack" style={{ maxWidth: 520 }}>
          <Flash err={searchParams.err ? ERRORS[searchParams.err] ?? ERRORS.google : null} />
          {googleEnabled() && <><GoogleButton next={searchParams.next} /><OrDivider /></>}
          <LoginForm next={searchParams.next} />
        </div>
      </section>
    </>
  );
}
