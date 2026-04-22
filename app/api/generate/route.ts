import { NextResponse } from "next/server";
import { generateLines, type Prospect, type Sender } from "@/lib/anthropic";
import { deductCredit, hasCredits } from "@/lib/credits";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase-server";

export const runtime = "nodejs";

interface Body {
  prospect: Prospect;
  sender: Sender;
  linkedin_url?: string;
}

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { prospect, sender } = body;
  if (!prospect?.name || !sender?.name) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  // Credit check BEFORE hitting Claude — never trust the client.
  if (!(await hasCredits(user.id))) {
    return NextResponse.json({ error: "no_credits" }, { status: 403 });
  }

  let result;
  try {
    result = await generateLines(prospect, sender);
  } catch {
    // Claude failed or returned invalid JSON twice — don't deduct credit.
    return NextResponse.json({ error: "generation_failed" }, { status: 500 });
  }

  // Deduct credit and record the generation. If one fails, log and continue —
  // the user already got their result.
  try {
    await deductCredit(user.id);
  } catch {
    return NextResponse.json({ error: "credit_deduction_failed" }, { status: 500 });
  }

  try {
    await supabaseAdmin().from("generations").insert({
      user_id: user.id,
      prospect_name: prospect.name,
      prospect_title: prospect.title,
      prospect_company: prospect.company,
      linkedin_url: body.linkedin_url ?? null,
      lines: result.lines,
      credits_used: 1,
    });
  } catch (err) {
    console.error("failed to insert generation row", err);
  }

  return NextResponse.json({
    prospect_name: result.prospect_name,
    lines: result.lines,
  });
}
