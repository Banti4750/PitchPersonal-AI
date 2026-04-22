import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToneBadge } from "@/components/ToneBadge";
import { NavBar } from "@/components/NavBar";

const DEMO_LINES = [
  {
    tone: "compliment",
    line:
      "Your Substack piece on vertical SaaS defensibility has been circulating on our team Slack for two weeks.",
  },
  {
    tone: "shared_pain",
    line:
      "Running RevOps at a Series B feels like building the plane mid-flight — especially with attribution noise from paid.",
  },
  {
    tone: "curiosity",
    line:
      "Curious — did the switch from HubSpot to Salesforce actually reduce SDR ramp time, or was it mostly a vibes win?",
  },
  {
    tone: "value_driven",
    line:
      "Teams at your stage usually unlock 18% more pipeline just by fixing lead routing before touching ICP scoring.",
  },
  {
    tone: "casual",
    line:
      "Saw you're hiring two more AEs this quarter — that's a nice problem to have.",
  },
];

const PACKS = [
  {
    name: "Starter",
    price: "$10",
    credits: "50 credits",
    blurb: "Good for testing",
    href: "/signup",
  },
  {
    name: "Popular",
    price: "$15",
    credits: "120 credits",
    blurb: "Most popular",
    href: "/signup",
    highlight: true,
  },
  {
    name: "Agency",
    price: "$100/mo",
    credits: "Unlimited",
    blurb: "For power users",
    href: "/signup",
  },
];

export default function Landing() {
  return (
    <>
      <NavBar
        right={
          <>
            <Link href="/login" className="text-white/80 hover:text-white">
              Log in
            </Link>
            <Button asChild variant="secondary" size="sm">
              <Link href="/signup">Get started free</Link>
            </Button>
          </>
        }
      />

      <main className="container flex flex-col gap-20 py-16">
        <section className="flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-secondary px-3 py-1 text-xs">
            <Sparkles className="h-3 w-3" />
            Claude Sonnet 4 under the hood
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Cold emails that don&apos;t sound cold.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Paste a LinkedIn URL. Get 5 hyper-personalized openers in 10 seconds.
          </p>
          <div className="mt-8 flex gap-3">
            <Button asChild size="lg">
              <Link href="/signup">Get started free</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#demo">See a demo</Link>
            </Button>
          </div>
        </section>

        <section id="demo" className="flex flex-col gap-6">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-2xl font-semibold">Live example</h2>
            <p className="text-muted-foreground">
              Prospect: VP Revenue Operations at a Series B SaaS.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_LINES.map((d, i) => (
              <Card key={i}>
                <CardContent className="flex flex-col gap-3 p-5">
                  <ToneBadge tone={d.tone} />
                  <p className="text-sm leading-relaxed">{d.line}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="pricing" className="flex flex-col gap-6">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-2xl font-semibold">Simple pricing</h2>
            <p className="text-muted-foreground">Credits never expire.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {PACKS.map((p) => (
              <Card
                key={p.name}
                className={p.highlight ? "border-primary shadow-lg" : undefined}
              >
                <CardContent className="flex flex-col gap-3 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{p.name}</h3>
                    {p.highlight && <ToneBadge tone="value_driven" />}
                  </div>
                  <p className="text-3xl font-bold">{p.price}</p>
                  <p className="text-sm text-muted-foreground">{p.credits}</p>
                  <p className="text-sm">{p.blurb}</p>
                  <Button asChild className="mt-2">
                    <Link href={p.href}>Start free</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <footer className="border-t pt-8 text-center text-sm text-muted-foreground">
          PitchPersonal © {new Date().getFullYear()}
        </footer>
      </main>
    </>
  );
}
