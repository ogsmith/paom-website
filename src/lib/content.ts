import "server-only";
import { cache } from "react";
import { db } from "./db";

export const DEFAULT_SITE = {
  heroTitle: "The professional home for PAs in obesity medicine.",
  heroText: "Live and recorded webinars, CME, clinic resources, and a national community of PAs who treat obesity.",
  aboutMission:
    "The vision and mission of PAOM is to represent PAs practicing or interested in obesity medicine, so as to maximize the benefit of their services to the public, ensure their professional growth, personal excellence, and recognition, and support their efforts to improve the quality, accessibility, and cost-effectiveness of patient-centered health care for patients with obesity.",
  duesCents: 5000,
  contactEmail: "pasinobesitymedicine@gmail.com",
  conferenceUrl: null as string | null,
  facebookUrl: "https://www.facebook.com/groups/PAsinObesityMedicine" as string | null,
  instagramUrl: "https://www.instagram.com/pasinobesitymedicine" as string | null,
  linkedinUrl: "https://www.linkedin.com/in/pasinobesitymedicine/" as string | null,
  heroImageId: null as string | null,
  heroImageAlt: null as string | null,
};

export const getSite = cache(async () => {
  const row = await db.siteContent.findUnique({ where: { id: 1 } });
  return row ?? { id: 1, ...DEFAULT_SITE, updatedAt: new Date() };
});
