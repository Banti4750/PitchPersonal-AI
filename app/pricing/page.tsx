import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { PricingClient } from "./PricingClient";

export default function PricingPage() {
  return (
    <>
      <NavBar
        right={
          <>
            <Link href="/dashboard" className="text-white/80 hover:text-white">
              Dashboard
            </Link>
          </>
        }
      />
      <main className="container py-16">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-semibold">Pricing</h1>
          <p className="mt-2 text-muted-foreground">Credits never expire.</p>
        </div>
        <PricingClient />
      </main>
    </>
  );
}
