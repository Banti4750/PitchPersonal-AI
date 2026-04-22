"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabaseBrowser } from "@/lib/supabase";

export default function Onboarding() {
  const router = useRouter();
  const supabase = supabaseBrowser();
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [icp, setIcp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace("/login");
      else setReady(true);
    });
  }, [supabase, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("Not signed in");
      setLoading(false);
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, company, icp })
      .eq("id", user.id);
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  if (!ready) return null;

  return (
    <div className="container flex min-h-screen items-center justify-center py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Tell us about yourself</CardTitle>
          <p className="text-sm text-muted-foreground">
            We use this to personalize the tone and context Claude generates for you.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Your name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Your company</Label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Who you help (ICP)</Label>
              <Textarea
                rows={3}
                placeholder="e.g. B2B SaaS founders between $1M and $10M ARR who are hiring their first VP of Sales"
                value={icp}
                onChange={(e) => setIcp(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Continue to dashboard"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
