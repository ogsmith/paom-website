"use client";
import { useFormState, useFormStatus } from "react-dom";
import { sendContact, type ContactState } from "./actions";
import { Flash } from "@/components/ui";

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>;
}

export function ContactForm() {
  const [state, action] = useFormState<ContactState, FormData>(sendContact, {});
  return (
    <form className="panel" action={action}>
      <div className="fields">
        <label htmlFor="c-name">Name<input id="c-name" name="name" required autoComplete="name" /></label>
        <label htmlFor="c-email">Email<input id="c-email" name="email" type="email" required autoComplete="email" /></label>
      </div>
      <label htmlFor="c-topic">Topic
        <select id="c-topic" name="topic"><option>Membership</option><option>Webinars and events</option><option>Speaking or partnering</option><option>Something else</option></select>
      </label>
      <label htmlFor="c-msg">Message<textarea id="c-msg" name="message" required /></label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true" />
      <Flash ok={state.ok} err={state.err} />
      <div><Submit /></div>
    </form>
  );
}
