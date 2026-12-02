import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set.");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });
  return client;
}

export const stripeEnabled = () => !!process.env.STRIPE_SECRET_KEY;

/** Stripe Tax is opt-in: set STRIPE_AUTOMATIC_TAX=true after adding the origin address and registrations in Stripe. */
export const automaticTax = () => process.env.STRIPE_AUTOMATIC_TAX === "true";

const PRODUCT_ID = "paom_membership";
const priceCache = new Map<string, string>();

/**
 * The Price for annual dues, reused across checkouts so Stripe reports group under one Product.
 * Each dues amount gets its own Price (found by lookup key), so changing dues in the admin just
 * creates a new Price the next time someone pays.
 */
export async function duesPrice(amountCents: number, recurring: boolean): Promise<string> {
  const key = `paom_dues_${recurring ? "yearly" : "once"}_${amountCents}`;
  const cached = priceCache.get(key);
  if (cached) return cached;
  const s = stripe();
  const found = await s.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  let id = found.data[0]?.id;
  if (!id) {
    await s.products.retrieve(PRODUCT_ID).catch(async (e: { code?: string }) => {
      if (e?.code !== "resource_missing") throw e;
      await s.products.create({ id: PRODUCT_ID, name: "PAOM annual membership", description: "12 months of PAOM membership" });
    });
    const price = await s.prices.create({
      product: PRODUCT_ID,
      currency: "usd",
      unit_amount: amountCents,
      lookup_key: key,
      ...(recurring ? { recurring: { interval: "year" } } : {}),
      ...(automaticTax() ? { tax_behavior: "exclusive" } : {}),
    });
    id = price.id;
  }
  priceCache.set(key, id);
  return id;
}

let portalConfig: string | null = null;

/** A customer portal configuration, created on first use so the portal works without a Dashboard step. */
export async function portalConfiguration(): Promise<string> {
  if (portalConfig) return portalConfig;
  const s = stripe();
  const existing = await s.billingPortal.configurations.list({ active: true, limit: 10 });
  const pick = existing.data.find((c) => c.is_default) ?? existing.data[0];
  portalConfig =
    pick?.id ??
    (
      await s.billingPortal.configurations.create({
        business_profile: { headline: "PAOM membership billing" },
        features: {
          invoice_history: { enabled: true },
          payment_method_update: { enabled: true },
          customer_update: { enabled: true, allowed_updates: ["email", "address", "name"] },
          subscription_cancel: { enabled: true, mode: "at_period_end" },
        },
      })
    ).id;
  return portalConfig;
}
