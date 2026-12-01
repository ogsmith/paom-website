import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { fulfillCheckout, recordInvoicePaid } from "@/lib/membership";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
      await fulfillCheckout(event.data.object);
      break;
    case "invoice.paid":
      await recordInvoicePaid(event.data.object);
      break;
    case "invoice.payment_failed": {
      const inv = event.data.object;
      const subId = typeof inv.subscription === "string" ? inv.subscription : inv.subscription?.id;
      const m = subId ? await db.membership.findUnique({ where: { stripeSubscriptionId: subId } }) : null;
      if (m) {
        await db.membership.update({ where: { id: m.id }, data: { status: "PAST_DUE" } });
        await logActivity(m.userId, "payment", "Automatic renewal payment failed");
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const m = await db.membership.findUnique({ where: { stripeSubscriptionId: sub.id } });
      if (m) {
        const on = event.type === "customer.subscription.updated" && !sub.cancel_at_period_end && sub.status !== "canceled";
        await db.membership.update({
          where: { id: m.id },
          data: { autoRenew: on, ...(event.type === "customer.subscription.deleted" ? { stripeSubscriptionId: null } : {}) },
        });
      }
      break;
    }
  }
  return NextResponse.json({ received: true });
}
