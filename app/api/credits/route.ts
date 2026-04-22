import { NextResponse } from "next/server";
import { getCredits } from "@/lib/credits";
import { supabaseServer } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const credits = await getCredits(user.id);
  return NextResponse.json({ credits });
}
