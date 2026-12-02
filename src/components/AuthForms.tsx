"use client";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { login, requestReset, resetPassword, type FormState } from "@/app/actions/auth";
import { Flash } from "./ui";

function Submit({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending}>{pending ? busy : label}</button>;
}

export function LoginForm({ next }: { next?: string }) {
  const [s, action] = useFormState<FormState, FormData>(login, {});
  return (
    <form className="panel" action={action}>
      {next && <input type="hidden" name="next" value={next} />}
      <label htmlFor="l-email">Email or username<input id="l-email" name="email" type="text" required autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
      <label htmlFor="l-pass">Password<input id="l-pass" name="password" type="password" required autoComplete="current-password" /></label>
      <Flash err={s.err} />
      <Submit label="Sign in" busy="Signing in…" />
      <p className="hint"><Link href="/forgot-password">Set or reset your password</Link> · Not a member yet? <Link href="/join">Join PAOM</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [s, action] = useFormState<FormState, FormData>(requestReset, {});
  return (
    <form className="panel" action={action}>
      <label htmlFor="f-email">Email<input id="f-email" name="email" type="email" required autoComplete="email" /></label>
      <Flash ok={s.ok} err={s.err} />
      <Submit label="Email me a link" busy="Sending…" />
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [s, action] = useFormState<FormState, FormData>(resetPassword, {});
  return (
    <form className="panel" action={action}>
      <input type="hidden" name="token" value={token} />
      <label htmlFor="r-pass">New password<input id="r-pass" name="password" type="password" minLength={8} required autoComplete="new-password" /><span className="hint">At least 8 characters.</span></label>
      <Flash err={s.err} />
      <Submit label="Save password and sign in" busy="Saving…" />
    </form>
  );
}
