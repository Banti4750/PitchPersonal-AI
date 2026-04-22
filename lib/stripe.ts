import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-09-30.acacia",
});

export type Pack = "starter" | "popular" | "agency";

export interface PackConfig {
  name: string;
  credits: number;
  amount: number; // cents
  mode: "payment" | "subscription";
  priceEnv: string;
}

export const PACKS: Record<Pack, PackConfig> = {
  starter: {
    name: "Starter",
    credits: 50,
    amount: 1000,
    mode: "payment",
    priceEnv: "STRIPE_PRICE_STARTER",
  },
  popular: {
    name: "Popular",
    credits: 120,
    amount: 1500,
    mode: "payment",
    priceEnv: "STRIPE_PRICE_POPULAR",
  },
  agency: {
    name: "Agency",
    credits: 999999, // treated as effectively unlimited
    amount: 10000,
    mode: "subscription",
    priceEnv: "STRIPE_PRICE_AGENCY",
  },
};
