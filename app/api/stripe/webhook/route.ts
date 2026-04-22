import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { addCredits } from "@/lib/credits";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-server";

export const runtime = "nodejs";
// Disable Next's default body parsing — Stripe needs the raw body for signature verification.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !secret) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch (err) {
    console.error("stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id || session.client_reference_id;
      const credits = Number(session.metadata?.credits ?? 0);
      const amount = session.amount_total ?? 0;

      if (userId && credits > 0) {
        await addCredits(userId, credits);
        await supabaseAdmin().from("purchases").insert({
          user_id: userId,
          stripe_session_id: session.id,
          credits_purchased: credits,
          amount_paid: amount,
        });
      }
    }
  } catch (err) {
    // Stripe expects a 200 even on internal failures so it doesn't retry forever.
    console.error("stripe webhook handler error", err);
  }

  return NextResponse.json({ received: true });
}
