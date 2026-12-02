import "server-only";

type Mail = { to: string; subject: string; text: string; html?: string };

export const appUrl = () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const from = () => process.env.EMAIL_FROM ?? "PAOM <no-reply@paom.org>";
export const emailEnabled = () => !!process.env.RESEND_API_KEY;

/** Sends one email through Resend when RESEND_API_KEY is set; otherwise logs it. */
export async function sendEmail({ to, subject, text, html }: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email:not-sent] to=${to} subject=${subject}\n${text}`);
    return { ok: true, logged: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: from(), to, subject, text, ...(html ? { html } : {}) }),
  });
  if (!res.ok) {
    console.error("[email:error]", res.status, await res.text());
    return { ok: false };
  }
  return { ok: true };
}

/**
 * Sends the same email to many people, one message per recipient (no shared To line),
 * using Resend's batch endpoint in groups of 100. Returns how many were accepted.
 */
export async function sendBulk(to: string[], mail: Omit<Mail, "to">) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email:not-sent] bulk x${to.length} subject=${mail.subject}\n${mail.text}`);
    return { sent: to.length, failed: 0, logged: true };
  }
  let sent = 0, failed = 0;
  const unsubscribe = `<${appUrl()}/members/account>`;
  for (let i = 0; i < to.length; i += 100) {
    const chunk = to.slice(i, i + 100);
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(chunk.map((addr) => ({ from: from(), to: addr, subject: mail.subject, text: mail.text, html: mail.html, headers: { "List-Unsubscribe": unsubscribe } }))),
    });
    if (res.ok) sent += chunk.length;
    else {
      failed += chunk.length;
      console.error("[email:batch-error]", res.status, await res.text());
    }
  }
  return { sent, failed };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Simple, email-client-safe HTML layout in PAOM colors. */
export function emailHtml(opts: { eyebrow: string; title: string; body: string; imageUrl?: string | null; imageAlt?: string | null; cta?: { label: string; url: string }; footer: string }) {
  const paras = esc(opts.body).split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px;line-height:1.6">${p.replace(/\n/g, "<br>")}</p>`).join("");
  return `<!doctype html><html><body style="margin:0;background:#f2f5f6;font-family:Helvetica,Arial,sans-serif;color:#1b2a38">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f5f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="background:#003070;padding:16px 28px;border-left:6px solid #2eabe1"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ffffff;border-radius:6px;padding:2px;line-height:0"><img src="${appUrl()}/brand/paom-mark-email.png" alt="PAOM" width="44" height="44" style="display:block;border:0"></td><td style="padding-left:12px"><span style="color:#ffffff;font-family:Georgia,serif;font-size:22px;font-weight:bold">PAOM</span><br><span style="color:#b8cbe4;font-size:12px">PAs in Obesity Medicine</span></td></tr></table></td></tr>
${opts.imageUrl ? `<tr><td><img src="${esc(opts.imageUrl)}" alt="${esc(opts.imageAlt ?? "")}" width="600" style="display:block;width:100%;max-width:600px;height:auto"></td></tr>` : ""}
<tr><td style="padding:28px">
<div style="font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#165a99;margin-bottom:8px">${esc(opts.eyebrow)}</div>
<h1 style="font-family:Georgia,serif;font-size:24px;line-height:1.25;margin:0 0 16px;color:#1b2a38">${esc(opts.title)}</h1>
${paras}
${opts.cta ? `<p style="margin:24px 0 0"><a href="${esc(opts.cta.url)}" style="display:inline-block;background:#1f6fb8;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">${esc(opts.cta.label)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #dbe3e7;font-size:12px;color:#5a6b7a;line-height:1.5">${opts.footer}</td></tr>
</table></td></tr></table></body></html>`;
}
