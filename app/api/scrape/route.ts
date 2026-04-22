import { NextResponse } from "next/server";
import { scrapeLinkedIn } from "@/lib/scraper";
import { supabaseServer } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { linkedin_url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const linkedinUrl = body.linkedin_url?.trim();
  if (!linkedinUrl || !/linkedin\.com\/in\//i.test(linkedinUrl)) {
    return NextResponse.json({ error: "invalid_url" }, { status: 400 });
  }

  try {
    const prospect = await scrapeLinkedIn(linkedinUrl);
    return NextResponse.json(prospect);
  } catch {
    // Fallback: empty payload so the UI can auto-switch to manual entry.
    return NextResponse.json(
      {
        error: "scrape_failed",
        name: "",
        title: "",
        company: "",
        headline: "",
        about: "",
        recent_post: "",
        company_news: "",
      },
      { status: 200 },
    );
  }
}
