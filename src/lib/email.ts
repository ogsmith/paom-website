import "server-only";

type Mail = { to: string; subject: string; text: string };

/** Sends through Resend when RESEND_API_KEY is set; otherwise logs the email. */
export async function sendEmail({ to, subject, text }: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email:not-sent] to=${to} subject=${subject}\n${text}`);
    return { ok: true, logged: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "PAOM <no-reply@paom.org>", to, subject, text }),
  });
  if (!res.ok) {
    console.error("[email:error]", res.status, await res.text());
    return { ok: false };
  }
  return { ok: true };
}

export const appUrl = () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
