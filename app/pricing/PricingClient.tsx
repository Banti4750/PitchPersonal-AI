"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToneBadge } from "@/components/ToneBadge";

const PACKS = [
  {
    id: "starter" as const,
    name: "Starter",
    price: "$10",
    credits: "50 credits",
    blurb: "Good for testing",
  },
  {
    id: "popular" as const,
    name: "Popular",
    price: "$15",
    credits: "120 credits",
    blurb: "Most popular",
    highlight: true,
  },
  {
    id: "agency" as const,
    name: "Agency",
    price: "$100/mo",
    credits: "Unlimited",
    blurb: "For power users",
  },
];

export function PricingClient() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const buy = async (pack: "starter" | "popular" | "agency") => {
    setError(null);
    setLoading(pack);
    try {
      const res = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pack }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok || !data.url) {
        setError(data.error ?? "Checkout failed");
        setLoading(null);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error");
      setLoading(null);
    }
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {PACKS.map((p) => (
          <Card key={p.id} className={p.highlight ? "border-primary shadow-lg" : undefined}>
            <CardContent className="flex flex-col gap-3 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{p.name}</h3>
                {p.highlight && <ToneBadge tone="value_driven" />}
              </div>
              <p className="text-3xl font-bold">{p.price}</p>
              <p className="text-sm text-muted-foreground">{p.credits}</p>
              <p className="text-sm">{p.blurb}</p>
              <Button onClick={() => buy(p.id)} disabled={loading !== null}>
                {loading === p.id ? "Redirecting..." : "Buy"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {error && <p className="mt-4 text-center text-sm text-destructive">{error}</p>}
    </>
  );
}
