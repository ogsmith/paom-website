/**
 * Seeds site content and an admin account. Safe to re-run: existing rows are left alone.
 * Content below comes from PAOM's current MyPA Network site.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const OLD = "https://pasinobesitymedicine.mypanetwork.com";
const day = (s: string) => new Date(`${s}T12:00:00-05:00`);

async function main() {
  await db.siteContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      heroTitle: "The professional home for PAs in obesity medicine.",
      heroText: "Live and recorded webinars, CME, clinic resources, and a national community of PAs who treat obesity.",
      aboutMission:
        "The vision and mission of PAOM is to represent PAs practicing or interested in obesity medicine, so as to maximize the benefit of their services to the public, ensure their professional growth, personal excellence, and recognition, and support their efforts to improve the quality, accessibility, and cost-effectiveness of patient-centered health care for patients with obesity.",
      duesCents: 5000,
      contactEmail: process.env.SEED_ADMIN_EMAIL ?? "info@paom.org",
    },
  });

  // The admin login. SEED_ADMIN_PASSWORD is the source of truth: each build sets the admin's
  // password to it, so changing it in Vercel and redeploying changes the admin password.
  const username = (process.env.SEED_ADMIN_USERNAME?.trim() || "paom_admin").toLowerCase();
  const email = (process.env.SEED_ADMIN_EMAIL?.trim() || "admin@paom.org").toLowerCase();
  const pw = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (!pw) {
    console.log("SEED_ADMIN_PASSWORD not set: skipped admin account.");
  } else if (pw.length < 12) {
    // Warn instead of failing: this seed also runs on every Vercel build.
    console.warn("SEED_ADMIN_PASSWORD is shorter than 12 characters: skipped admin account.");
  } else {
    const existing = (await db.user.findUnique({ where: { username } })) ?? (await db.user.findUnique({ where: { email } }));
    if (existing) {
      const same = !!existing.passwordHash && (await bcrypt.compare(pw, existing.passwordHash));
      await db.user.update({
        where: { id: existing.id },
        data: { role: "ADMIN", username, ...(same ? {} : { passwordHash: await bcrypt.hash(pw, 12) }) },
      });
      console.log(`Admin account ready: ${username}${same ? "" : " (password updated from SEED_ADMIN_PASSWORD)"}`);
    } else {
      await db.user.create({
        data: { email, username, name: process.env.SEED_ADMIN_NAME?.trim() || "PAOM Admin", role: "ADMIN", passwordHash: await bcrypt.hash(pw, 12) },
      });
      console.log(`Admin account created: ${username}`);
    }
  }

  if ((await db.event.count()) === 0) {
    await db.event.create({
      data: { title: "CKD, Obesity and GLP-1 Therapy: Navigating the Nutrition Intersection", startsAt: day("2026-12-02"), topic: "Nutrition", emailMembers: false, joinUrl: `${OLD}/page/1728-dec-2-2026-ckd-obesity-and-glp1-therapy-navigating-the-nutrition-intersection` },
    });
  }

  if ((await db.recording.count()) === 0) {
    await db.recording.createMany({
      data: [
        { title: "Breaking Down Barriers to Implementation of Culinary Medicine in Patient Care", airedOn: day("2026-08-26"), topic: "Nutrition", label: "Free CME", description: "How to bring culinary medicine into everyday patient care. Offered for 2 AMA PRA Category 1 credits (accreditation pending at airing)." },
        { title: "Lettuce Turnip the Beet: Lifestyle Medicine to Improve Cardiovascular Risk Factors Using Group Visits", airedOn: day("2026-04-30"), topic: "Lifestyle", label: "Webinar", description: "Using group visits and lifestyle medicine to improve cardiovascular risk factors. Co-hosted with PA colleagues in cardiology and hospital medicine." },
        { title: "Puzzle to Progress: Piecing Together Hypercortisolism", topic: "Endocrine", label: "3-part series", description: "A three-part series on recognizing, working up, and managing hypercortisolism in patients with obesity." },
      ],
    });
  }

  if ((await db.resource.count()) === 0) {
    await db.resource.createMany({
      data: [
        { group: "Continuing education", type: "LINK", title: "On-demand CE activities", description: "Enduring CME and CE courses listed for PAOM members.", url: `${OLD}/enduring-activities` },
        { group: "Organization", type: "LINK", title: "Bylaws and meeting minutes", description: "PAOM governing documents and board meeting minutes.", url: `${OLD}/bylaws-and-meeting-minutes` },
        { group: "Career", type: "LINK", title: "PA job board", description: "Open positions for PAs in obesity medicine.", url: `${OLD}/physician-assistant-jobs` },
      ],
    });
  }

  if ((await db.post.count()) === 0) {
    await db.post.createMany({
      data: [
        { slug: "dec-2-webinar-ckd-obesity-glp1", title: "Dec 2 webinar: CKD, Obesity and GLP-1 Therapy", status: "PUBLISHED", emailMembers: false, publishedAt: day("2026-11-15"), body: "Join us on December 2 for a webinar on navigating the nutrition intersection of chronic kidney disease, obesity, and GLP-1 therapy." },
        { slug: "free-cme-culinary-medicine", title: "Free CME webinar: Culinary Medicine in Patient Care", status: "PUBLISHED", emailMembers: false, publishedAt: day("2026-08-26"), body: "Our webinar on breaking down barriers to culinary medicine is in the recorded webinar library. It was offered for 2 AMA PRA Category 1 credits, pending accreditation at airing." },
        { slug: "paom-new-website", title: "PAOM has a new home", status: "DRAFT", emailMembers: true, body: "PAOM now has its own website, so it's easier to find us, join, and get to webinars and resources. Current members: use “Set or reset your password” with the email you used on the MyPA Network to sign in." },
      ],
    });
  }
  console.log("Seed complete.");
}

main().finally(() => db.$disconnect());
