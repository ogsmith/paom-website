"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";

/** Two-step submit: first click arms, second click submits. */
export function ConfirmButton({ label, confirm }: { label: string; confirm: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  return (
    <button
      className={`btn small${armed ? "" : " ghost"}`}
      type={armed ? "submit" : "button"}
      disabled={pending}
      onClick={(e) => { if (!armed) { e.preventDefault(); setArmed(true); } }}
      onBlur={() => setArmed(false)}
    >
      {pending ? "Working…" : armed ? confirm : label}
    </button>
  );
}
