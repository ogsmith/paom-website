const TZ = "America/New_York";

export const money = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export const longDate = (d: Date | null | undefined) =>
  d ? d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: TZ }) : "";

export const shortDate = (d: Date | null | undefined) =>
  d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TZ }) : "";

export const isoDate = (d: Date | null | undefined) =>
  d ? d.toLocaleDateString("en-CA", { timeZone: TZ }) : "";

export const monthDay = (d: Date) => ({
  m: d.toLocaleDateString("en-US", { month: "short", timeZone: TZ }),
  d: d.toLocaleDateString("en-US", { day: "numeric", timeZone: TZ }),
});

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "post";

/** Parse a yyyy-mm-dd form value as noon Eastern so it never slips a day. */
export const parseDay = (v: string) => (v ? new Date(`${v}T12:00:00-05:00`) : null);

export const addYear = (from: Date) => {
  const d = new Date(from);
  d.setFullYear(d.getFullYear() + 1);
  return d;
};
