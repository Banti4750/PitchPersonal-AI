"use client";

import { Coins } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function CreditBadge({
  credits,
  className,
}: {
  credits: number | null;
  className?: string;
}) {
  const value = credits == null ? "—" : credits >= 999999 ? "∞" : credits;
  const low = typeof credits === "number" && credits <= 1;

  return (
    <Link
      href="/pricing"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition-colors hover:bg-accent",
        low ? "border-destructive/50 text-destructive" : "border-border",
        className,
      )}
    >
      <Coins className="h-4 w-4" />
      {value} {typeof value === "number" || value === "∞" ? "credits" : ""}
    </Link>
  );
}
