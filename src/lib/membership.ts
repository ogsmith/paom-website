import "server-only";
import type Stripe from "stripe";
import { db } from "./db";
import { automaticTax, duesPrice, stripe } from "./stripe";
import { logActivity } from "./activity";
import { appUrl, sendEmail } from "./email";
import { addYear, longDate, money } from "./format";

/** Customer fields shared by every Checkout, plus Stripe Tax settings when it's turned on. */
function customerParams(customerId: string | null | undefined, email: string) {
  const tax = automaticTax();
  return {
    ...(customerId ? { customer: customerId } : { customer_email: email }),
    ...(tax
      ? {
          automatic_tax: { enabled: true },
          billing_address_collection: "required" as const,
          ...(customerId ? { customer_update: { address: "auto" as const, name: "auto" as const } } : {}),
        }
      : {}),
  };
}

/** Start a Stripe Checkout for joining or renewing. Returns the URL to redirect to. */
export async function createCheckout(opts: { userId: string; email: string; amountCents: number; autoRenew: boolean; kind: "join" | "renew" }) {
  const m = await db.membership.findUnique({ where: { userId: opts.userId } });
  const common = {
    client_reference_id: opts.userId,
    metadata: { userId: opts.userId, kind: opts.kind },
    success_url: `${appUrl()}/join/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl()}/${opts.kind === "join" ? "join" : "members/account"}?canceled=1`,
    ...customerParams(m?.stripeCustomerId, opts.email),
    allow_promotion_codes: true,
  } satisfies Partial<Stripe.Checkout.SessionCreateParams>;
  const price = await duesPrice(opts.amountCents, opts.autoRenew);

  const session = opts.autoRenew
    ? await stripe().checkout.sessions.create({
        ...common,
        mode: "subscription",
        line_items: [{ quantity: 1, price }],
        subscription_data: { metadata: { userId: opts.userId } },
      })
    : await stripe().checkout.sessions.create({
        ...common,
        mode: "payment",
        customer_creation: m?.stripeCustomerId ? undefined : "always",
        line_items: [{ quantity: 1, price }],
        // A paid invoice (PDF) members can submit to their employer for reimbursement.
        invoice_creation: { enabled: true, invoice_data: { description: "PAOM annual membership dues", metadata: { userId: opts.userId } } },
      });
  return session.url!;
}

/** Turn on auto-renew for a member who already has paid-through time: no charge until expiry. */
export async function createAutoRenewSetup(opts: { userId: string; email: string; amountCents: number; expiresAt: Date }) {
  const m = await db.membership.findUnique({ where: { userId: opts.userId } });
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    client_reference_id: opts.userId,
    metadata: { userId: opts.userId, kind: "autorenew" },
    ...customerParams(m?.stripeCustomerId, opts.email),
    line_items: [{ quantity: 1, price: await duesPrice(opts.amountCents, true) }],
    subscription_data: { trial_end: Math.floor(opts.expiresAt.getTime() / 1000), metadata: { userId: opts.userId } },
    success_url: `${appUrl()}/join/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl()}/members/account?canceled=1`,
  });
  return session.url!;
}

/** Record a completed checkout. Safe to call more than once for the same session. */
export async function fulfillCheckout(session: Stripe.Checkout.Session) {
  const userId = session.client_reference_id ?? session.metadata?.userId;
  if (!userId || session.status !== "complete") return;
  const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;
  const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null;
  const user = await db.user.findUnique({ where: { id: userId }, include: { membership: true } });
  if (!user) return;

  // Auto-renew set up for time already paid: attach the subscription, no charge yet.
  if (session.metadata?.kind === "autorenew") {
    await db.membership.update({ where: { userId }, data: { autoRenew: true, stripeCustomerId: customerId ?? undefined, stripeSubscriptionId: subscriptionId } });
    await logActivity(userId, "renew", "Turned on automatic renewal");
    return;
  }

  if (await db.payment.findUnique({ where: { stripeId: session.id } })) return;
  const amount = session.amount_total ?? user.membership?.amountCents ?? 0;
  const now = new Date();
  const prev = user.membership?.expiresAt && user.membership.expiresAt > now ? user.membership.expiresAt : now;
  const expiresAt = addYear(prev);
  const isRenewal = !!user.membership?.startedAt;

  await db.$transaction([
    db.payment.create({ data: { userId, amountCents: amount, description: isRenewal ? "Membership renewal" : "New membership", stripeId: session.id } }),
    db.membership.upsert({
      where: { userId },
      create: { userId, amountCents: amount, status: "ACTIVE", startedAt: now, expiresAt, autoRenew: !!subscriptionId, stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId },
      update: {
        status: "ACTIVE",
        amountCents: amount,
        startedAt: user.membership?.startedAt ?? now,
        expiresAt,
        autoRenew: subscriptionId ? true : user.membership?.stripeSubscriptionId ? user.membership.autoRenew : false,
        stripeCustomerId: customerId ?? undefined,
        stripeSubscriptionId: subscriptionId ?? undefined,
      },
    }),
  ]);
  await logActivity(userId, isRenewal ? "renew" : "join", `${isRenewal ? "Renewed" : "Joined PAOM"}, paid ${money(amount)}`);
  await sendEmail({
    to: user.email,
    subject: isRenewal ? "Your PAOM membership is renewed" : "Welcome to PAOM",
    text: `Hi ${user.name.split(" ")[0]},\n\n${isRenewal ? "Thanks for renewing." : "Welcome to PAOM!"} We received your payment of ${money(amount)}. Your membership is active through ${longDate(expiresAt)}.\n\nSign in to the member area: ${appUrl()}/members\n\nPAs in Obesity Medicine`,
  });
}

/** Subscription renewal invoices (not the first one, which checkout already recorded). */
export async function recordInvoicePaid(invoice: Stripe.Invoice) {
  if (invoice.billing_reason === "subscription_create" || !invoice.subscription || invoice.amount_paid === 0) return;
  const subId = typeof invoice.subscription === "string" ? invoice.subscription : invoice.subscription.id;
  const m = await db.membership.findUnique({ where: { stripeSubscriptionId: subId }, include: { user: true } });
  if (!m || (await db.payment.findUnique({ where: { stripeId: invoice.id } }))) return;
  const periodEnd = invoice.lines.data[0]?.period?.end;
  const expiresAt = periodEnd ? new Date(periodEnd * 1000) : addYear(m.expiresAt && m.expiresAt > new Date() ? m.expiresAt : new Date());
  await db.$transaction([
    db.payment.create({ data: { userId: m.userId, amountCents: invoice.amount_paid, description: "Automatic renewal", stripeId: invoice.id } }),
    db.membership.update({ where: { id: m.id }, data: { status: "ACTIVE", expiresAt } }),
  ]);
  await logActivity(m.userId, "renew", `Renewed automatically, paid ${money(invoice.amount_paid)}`);
  await sendEmail({
    to: m.user.email,
    subject: "Your PAOM membership renewed",
    text: `Hi ${m.user.name.split(" ")[0]},\n\nYour PAOM membership renewed automatically. We charged ${money(invoice.amount_paid)}, and you're a member through ${longDate(expiresAt)}.\n\nManage renewal settings: ${appUrl()}/members/account\n\nPAs in Obesity Medicine`,
  });
}
