import "server-only";
import { cache } from "react";
import { db } from "./db";

/**
 * Every editable piece of page text, grouped by page. The admin's "Pages" editor is built from
 * this list, and pages read their text with getText(). A value saved in the admin (PageText table)
 * wins; otherwise the default below is shown.
 *
 * Types: "line" is one line, "text" is paragraphs (blank line between them; [label](https://…) makes
 * a link), "list" is one bullet per line.
 */
export type TextField = { key: string; label: string; type: "line" | "text" | "list"; default: string; hint?: string };
export type PageDef = { id: string; label: string; path: string; fields: TextField[] };

const hero = (eyebrow: string, title: string, lede: string): TextField[] => [
  { key: "eyebrow", label: "Small label above the headline", type: "line", default: eyebrow },
  { key: "heroTitle", label: "Headline", type: "line", default: title },
  { key: "heroText", label: "Intro under the headline", type: "text", default: lede },
];

export const PAGES: PageDef[] = [
  {
    id: "home", label: "Home page", path: "/",
    fields: [
      ...hero("PAs in Obesity Medicine", "The professional home for PAs in obesity medicine.", "Live and recorded webinars, CME, clinic resources, and a national community of PAs who treat obesity."),
      { key: "careEyebrow", label: "Photo section: small label", type: "line", default: "Who we are" },
      { key: "careTitle", label: "Photo section: heading", type: "line", default: "PAs helping PAs care for patients with obesity" },
      { key: "careText", label: "Photo section: text", type: "text", default: "PAOM connects physician assistants and associates who treat obesity with the education, tools and colleagues to deliver compassionate, evidence-based care." },
      { key: "membersEyebrow", label: "Benefits: small label", type: "line", default: "What members get" },
      { key: "membersTitle", label: "Benefits: heading", type: "line", default: "Everything in one place, built for working clinicians" },
      { key: "card1Title", label: "Benefit 1: title", type: "line", default: "Live webinars" },
      { key: "card1Text", label: "Benefit 1: text", type: "text", default: "Evening sessions on medications, nutrition, lifestyle treatment, and running an obesity practice. Join links are posted in the member area." },
      { key: "card2Title", label: "Benefit 2: title", type: "line", default: "Recorded webinars" },
      { key: "card2Text", label: "Benefit 2: text", type: "text", default: "Missed a session? Every recorded webinar is available to watch on your schedule, sorted by topic." },
      { key: "card3Title", label: "Benefit 3: title", type: "line", default: "CE and clinic resources" },
      { key: "card3Text", label: "Benefit 3: text", type: "text", default: "On-demand CE, reference sheets, templates, and patient handouts you can use in practice the next day." },
      { key: "newsTitle", label: "News: heading", type: "line", default: "Latest from PAOM" },
      { key: "confEyebrow", label: "Conference: small label", type: "line", default: "Annual conference" },
      { key: "confTitle", label: "Conference: heading", type: "line", default: "The PAOM Annual Conference" },
      { key: "confText", label: "Conference: text", type: "text", default: "Registration, the agenda, and travel details are on the conference website, run by our partner Focus Med." },
      { key: "joinTitle", label: "Join box: heading", type: "line", default: "New to PAOM?" },
      { key: "joinText", label: "Join box: text", type: "text", default: "Join online in about two minutes. Membership runs for 12 months from the day you join, and we email you before it renews." },
      { key: "joinList", label: "Join box: bullet points", type: "list", default: "Full access to live and recorded webinars\nMembers-only resources\nMember announcements by email" },
    ],
  },
  {
    id: "about", label: "About", path: "/about",
    fields: [
      ...hero("About PAOM", "PAs in Obesity Medicine", "PAOM brings together physician assistants and associates who care for patients with obesity, so they can learn from each other and practice with confidence."),
      { key: "missionTitle", label: "Mission: heading", type: "line", default: "Our mission" },
      { key: "mission", label: "Mission statement", type: "text", default: "The vision and mission of PAOM is to represent PAs practicing or interested in obesity medicine, so as to maximize the benefit of their services to the public, ensure their professional growth, personal excellence, and recognition, and support their efforts to improve the quality, accessibility, and cost-effectiveness of patient-centered health care for patients with obesity." },
      { key: "story", label: "Our story", type: "text", default: "PAOM began as a specialty group on the MyPA Network and grew into a community of more than a thousand PAs and students.\n\nThis website is our new home. Members can join and renew online, watch recorded webinars, and find current live event links in one place." },
      { key: "whatTitle", label: "Side box: heading", type: "line", default: "What we do" },
      { key: "whatList", label: "Side box: bullet points", type: "list", default: "Live webinars led by practicing clinicians\nA library of recorded sessions\nCE and clinic-ready resources\nAn annual conference with our partner Focus Med\nA peer community for questions and case discussion" },
    ],
  },
  {
    id: "board", label: "Board of Directors", path: "/board",
    fields: [
      ...hero("Leadership", "Board of Directors", "PAOM is led by a volunteer board of PAs who practice obesity medicine."),
      { key: "empty", label: "Shown when no board members are listed", type: "text", default: "Board members will be listed here soon." },
    ],
  },
  {
    id: "news", label: "News", path: "/news",
    fields: [
      ...hero("News", "News and announcements", "Updates from the PAOM board: webinars, CME, elections, conference news, and opportunities for PAs in obesity medicine."),
      { key: "empty", label: "Shown when there are no posts yet", type: "text", default: "No news yet. Check back soon." },
    ],
  },
  {
    id: "obesity", label: "Obesity Resources", path: "/obesity-resources",
    fields: [
      ...hero("Obesity Resources", "Obesity resources", "Trusted organizations, guidelines and patient resources for clinicians who treat obesity."),
      { key: "note", label: "Note under the links", type: "text", default: "Know a resource other PAs should see? [Send it to us](/contact)." },
      { key: "empty", label: "Shown when there are no links yet", type: "text", default: "Resources will be listed here soon." },
    ],
  },
  {
    id: "membership", label: "Membership", path: "/membership",
    fields: [
      ...hero("Membership", "Join PAOM", "One membership, one price. It covers every live webinar, the recorded webinar library, and member resources for 12 months."),
      { key: "benefits", label: "Price box: bullet points", type: "list", default: "Live webinars with join links in your member area\nAccess to every recorded webinar\nMembers-only clinic resources and templates\nMember announcements and event updates by email\nRenewal reminders before your membership ends" },
      { key: "payNote", label: "Price box: note under the buttons", type: "text", default: "Card payments are processed securely by Stripe. PAOM never sees or stores your card number." },
      { key: "faqTitle", label: "Questions: heading", type: "line", default: "Common questions" },
      { key: "faq1q", label: "Question 1", type: "line", default: "Who can join?" },
      { key: "faq1a", label: "Answer 1", type: "text", default: "Practicing PAs, PA students, and other clinicians with an interest in obesity medicine." },
      { key: "faq2q", label: "Question 2", type: "line", default: "When does my membership renew?" },
      { key: "faq2a", label: "Answer 2", type: "text", default: "Twelve months after you join. We email you 30 days and 7 days before it ends. You can turn automatic renewal on or off in your member area." },
      { key: "faq3q", label: "Question 3", type: "line", default: "I joined through the MyPA Network. Do I need to join again?" },
      { key: "faq3a", label: "Answer 3", type: "text", default: "No. Current members are being moved over. Use [Set or reset your password](/forgot-password) with the email you used on the MyPA Network." },
      { key: "faq4q", label: "Question 4", type: "line", default: "Does membership include the conference?" },
      { key: "faq4a", label: "Answer 4", type: "text", default: "Conference registration is separate and handled on the conference website." },
    ],
  },
  {
    id: "education", label: "Events & Education", path: "/education",
    fields: [
      ...hero("Events & Education", "Learn live. Catch up on demand.", "Live webinars, the recording library, CE, and clinic resources for PAs in obesity medicine, all in one place. Members get the join links."),
      { key: "liveTitle", label: "Upcoming webinars: heading", type: "line", default: "Upcoming webinars" },
      { key: "liveHint", label: "Upcoming webinars: note", type: "line", default: "Members get join links. Recordings are added to the archive afterward." },
      { key: "recTitle", label: "Recordings: heading", type: "line", default: "Recorded webinars" },
      { key: "resTitle", label: "Resources: heading", type: "line", default: "CE and clinic resources" },
      { key: "resHint", label: "Resources: note", type: "line", default: "Public links are open to everyone. Items marked Members need a sign-in." },
      { key: "newsTitle", label: "News: heading", type: "line", default: "Posts and announcements" },
      { key: "confTitle", label: "Conference box: heading", type: "line", default: "PAOM Annual Conference" },
      { key: "confText", label: "Conference box: text", type: "text", default: "Registration and the full program are on the conference website." },
    ],
  },
  {
    id: "conference", label: "Conference", path: "/conference",
    fields: [
      ...hero("Annual conference", "PAOM Annual Conference", "Obesity medicine education built for PAs, with CME and time with colleagues from across the country."),
      { key: "regTitle", label: "Main heading", type: "line", default: "Registration is on the conference site" },
      { key: "regText", label: "Main text", type: "text", default: "The PAOM Annual Conference is organized with our partner Focus Med. Registration, the agenda, speakers, hotel blocks, and CME details are on the conference website." },
      { key: "sideTitle", label: "Side box: heading", type: "line", default: "Our partner" },
      { key: "sideText", label: "Side box: text", type: "text", default: "The conference is run with Focus Med." },
    ],
  },
  {
    id: "contact", label: "Contact", path: "/contact",
    fields: [
      ...hero("Contact", "Get in touch", "Questions about membership, webinars, or speaking at a PAOM event? Send us a note."),
      { key: "otherTitle", label: "Side heading", type: "line", default: "Other ways to reach us" },
      { key: "otherText", label: "Side text", type: "text", hint: "The contact email from Settings is shown above this.", default: "Join the conversation in the [PAOM Facebook group](https://www.facebook.com/groups/PAsinObesityMedicine), where PAs and students share questions and cases.\n\nFor conference registration questions, contact Focus Med through the conference website." },
    ],
  },
  {
    id: "footer", label: "Footer (every page)", path: "/",
    fields: [
      { key: "tagline", label: "Footer description", type: "text", default: "PAs in Obesity Medicine. A professional community for physician assistants and associates who treat obesity, and those who want to." },
    ],
  },
];

export const pageDef = (id: string) => PAGES.find((p) => p.id === id);

/** All saved page text, read once per request. */
const saved = cache(async () => {
  const rows = await db.pageText.findMany();
  return new Map(rows.map((r) => [r.key, r.value]));
});

/** Returns a reader for one page's text: t("heroTitle"). */
export async function getText(pageId: string) {
  const page = pageDef(pageId);
  if (!page) throw new Error(`Unknown page ${pageId}`);
  const values = await saved();
  const defaults = new Map(page.fields.map((f) => [f.key, f.default]));
  const t = (key: string) => values.get(`${pageId}.${key}`) ?? defaults.get(key) ?? "";
  const list = (key: string) => t(key).split("\n").map((s) => s.trim()).filter(Boolean);
  return Object.assign(t, { list });
}
