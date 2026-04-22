"use client";

import { useState } from "react";
import { Lock, Sparkles, Link2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Skeleton } from "./ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ResultCard } from "./ResultCard";
import { UpgradeModal } from "./UpgradeModal";
import { EMPTY_PROSPECT, ProspectForm, type ProspectFormValue } from "./ProspectForm";

interface SenderContext {
  name: string;
  company: string;
  icp: string;
}

interface GeneratedLine {
  tone: string;
  line: string;
}

export function GenerateForm({
  initialSender,
  initialCredits,
  onCreditsChange,
}: {
  initialSender: SenderContext;
  initialCredits: number;
  onCreditsChange?: (n: number) => void;
}) {
  const [tab, setTab] = useState<"url" | "manual">("url");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [prospect, setProspect] = useState<ProspectFormValue>(EMPTY_PROSPECT);
  const [sender, setSender] = useState<SenderContext>(initialSender);
  const [credits, setCredits] = useState(initialCredits);
  const [scraping, setScraping] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const updateCredits = (n: number) => {
    setCredits(n);
    onCreditsChange?.(n);
  };

  const scrapeAndGenerate = async () => {
    setError(null);
    if (!linkedinUrl.trim()) {
      setError("Enter a LinkedIn URL");
      return;
    }
    setScraping(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ linkedin_url: linkedinUrl }),
      });
      const data = await res.json();
      if (data.error === "scrape_failed") {
        setTab("manual");
        setError("Scraping failed. Fill in details manually.");
        setScraping(false);
        return;
      }
      const next: ProspectFormValue = {
        ...EMPTY_PROSPECT,
        name: data.name ?? "",
        title: data.title ?? "",
        company: data.company ?? "",
        headline: data.headline ?? "",
        about: data.about ?? "",
        recent_post: data.recent_post ?? "",
        company_news: data.company_news ?? "",
      };
      setProspect(next);
      setScraping(false);
      await runGeneration(next, linkedinUrl);
    } catch {
      setScraping(false);
      setTab("manual");
      setError("Scraping failed. Fill in details manually.");
    }
  };

  const runGeneration = async (p: ProspectFormValue, url?: string) => {
    if (credits < 1) {
      setShowUpgrade(true);
      return;
    }
    if (!p.name.trim()) {
      setError("Prospect name is required");
      return;
    }
    setError(null);
    setGenerating(true);
    setResults(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          prospect: p,
          sender,
          linkedin_url: url,
        }),
      });
      const data = await res.json();
      if (res.status === 403 && data.error === "no_credits") {
        setShowUpgrade(true);
        return;
      }
      if (!res.ok) {
        setError(
          data.error === "generation_failed"
            ? "Generation failed, credit not deducted"
            : data.error || "Something went wrong",
        );
        return;
      }
      setResults(data.lines as GeneratedLine[]);
      updateCredits(Math.max(0, credits - 1));
    } catch {
      setError("Network error. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  const manualGenerate = () => runGeneration(prospect);

  const outOfCredits = credits < 1;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Generate openers</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "url" | "manual")}>
            <TabsList>
              <TabsTrigger value="url">
                <Link2 className="mr-2 h-4 w-4" />
                LinkedIn URL
              </TabsTrigger>
              <TabsTrigger value="manual">Manual entry</TabsTrigger>
            </TabsList>
            <TabsContent value="url">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  placeholder="https://www.linkedin.com/in/..."
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                />
                <Button onClick={scrapeAndGenerate} disabled={scraping || generating || outOfCredits}>
                  {outOfCredits && <Lock className="h-4 w-4" />}
                  {scraping ? "Scraping..." : "Scrape & generate"}
                </Button>
              </div>
            </TabsContent>
            <TabsContent value="manual">
              <ProspectForm value={prospect} onChange={setProspect} />
            </TabsContent>
          </Tabs>

          <div className="border-t pt-4">
            <p className="mb-3 text-sm font-medium">Your context</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                placeholder="Your name"
                value={sender.name}
                onChange={(e) => setSender({ ...sender, name: e.target.value })}
              />
              <Input
                placeholder="Your company"
                value={sender.company}
                onChange={(e) => setSender({ ...sender, company: e.target.value })}
              />
              <Input
                placeholder="Who you help"
                value={sender.icp}
                onChange={(e) => setSender({ ...sender, icp: e.target.value })}
              />
            </div>
          </div>

          {tab === "manual" && (
            <Button
              onClick={manualGenerate}
              disabled={generating || outOfCredits}
              size="lg"
            >
              {outOfCredits ? (
                <>
                  <Lock className="h-4 w-4" />
                  Generate 5 lines
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {generating ? "Generating..." : "Generate 5 lines"}
                </>
              )}
            </Button>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
          {outOfCredits && (
            <div className="flex items-center justify-between rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm">
              <span>You&apos;re out of credits.</span>
              <Button size="sm" onClick={() => setShowUpgrade(true)}>
                Buy more
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {(scraping || generating) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}

      {results && (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((r, i) => (
            <ResultCard key={i} tone={r.tone} line={r.line} />
          ))}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </div>
  );
}
