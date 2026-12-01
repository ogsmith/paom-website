"use client";
import { useFormState, useFormStatus } from "react-dom";
import { startJoin } from "@/app/actions/membership";
import type { FormState } from "@/app/actions/auth";
import { Flash } from "./ui";

function Submit({ price }: { price: string }) {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending}>{pending ? "Opening secure checkout…" : `Continue to payment (${price})`}</button>;
}

export function JoinForm({ price }: { price: string }) {
  const [s, action] = useFormState<FormState, FormData>(startJoin, {});
  return (
    <form action={action}>
      <div className="fields">
        <label htmlFor="j-first">First name<input id="j-first" name="first" required autoComplete="given-name" /></label>
        <label htmlFor="j-last">Last name<input id="j-last" name="last" required autoComplete="family-name" /></label>
        <label htmlFor="j-email">Email<input id="j-email" name="email" type="email" required autoComplete="email" /></label>
        <label htmlFor="j-pass">Create a password<input id="j-pass" name="password" type="password" required minLength={8} autoComplete="new-password" /><span className="hint">At least 8 characters.</span></label>
        <label htmlFor="j-cred">I am a<select id="j-cred" name="credential">{["Practicing PA", "PA student", "Other clinician"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <label htmlFor="j-state">State<input id="j-state" name="state" autoComplete="address-level1" /></label>
        <label htmlFor="j-setting" style={{ gridColumn: "1/-1" }}>Practice setting
          <select id="j-setting" name="setting">{["Primary care", "Obesity medicine clinic", "Bariatric surgery", "Endocrinology", "Pediatrics", "Other / student"].map((o) => <option key={o}>{o}</option>)}</select>
        </label>
      </div>
      <label className="inline" htmlFor="j-auto"><input type="checkbox" id="j-auto" name="autoRenew" defaultChecked /> Renew automatically each year. We email you 30 days before any charge, and you can turn this off anytime.</label>
      <label className="inline" htmlFor="j-news"><input type="checkbox" id="j-news" name="newsOptIn" defaultChecked /> Send me member announcements and event updates by email.</label>
      <Flash err={s.err} />
      <div><Submit price={price} /></div>
      <p className="hint">You&apos;ll enter your card on Stripe&apos;s secure checkout page. PAOM never sees your card number.</p>
    </form>
  );
}
