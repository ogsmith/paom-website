/**
 * Import current members exported from the MyPA Network.
 *
 *   npm run import:members -- path/to/members.csv
 *
 * CSV needs a header row with at least: name (or first,last), email.
 * Optional columns: expires (yyyy-mm-dd or m/d/yyyy), state, credential, joined.
 * Members without an expiry get one year from today. Existing emails are skipped.
 * Imported members sign in by using "Set or reset your password".
 */
import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((v) => v.trim())) rows.push(row);
  return rows;
}

const toDate = (v?: string) => {
  if (!v) return null;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00-05:00` : v);
  return isNaN(+d) ? null : d;
};

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: npm run import:members -- members.csv");
  const [header, ...rows] = parseCsv(fs.readFileSync(file, "utf8"));
  const h = header.map((x) => x.trim().toLowerCase());
  const col = (r: string[], ...names: string[]) => { for (const n of names) { const i = h.indexOf(n); if (i >= 0 && r[i]?.trim()) return r[i].trim(); } return undefined; };
  let added = 0, skipped = 0;
  for (const r of rows) {
    const email = col(r, "email", "email address")?.toLowerCase();
    const name = col(r, "name", "full name") ?? [col(r, "first", "first name"), col(r, "last", "last name")].filter(Boolean).join(" ");
    if (!email || !name) { skipped++; continue; }
    if (await db.user.findUnique({ where: { email } })) { skipped++; continue; }
    const expiresAt = toDate(col(r, "expires", "expiration", "expiration date", "renewal date")) ?? new Date(Date.now() + 365 * 864e5);
    const startedAt = toDate(col(r, "joined", "join date", "member since")) ?? new Date();
    await db.user.create({
      data: {
        email, name, state: col(r, "state") ?? null, credential: col(r, "credential", "type") ?? null,
        membership: { create: { amountCents: 5000, status: expiresAt > new Date() ? "ACTIVE" : "LAPSED", startedAt, expiresAt, autoRenew: false, source: "mypa-import" } },
        activity: { create: { type: "admin", detail: "Imported from the MyPA Network" } },
      },
    });
    added++;
  }
  console.log(`Imported ${added} members. Skipped ${skipped} (missing name/email or already present).`);
}

main().finally(() => db.$disconnect());
