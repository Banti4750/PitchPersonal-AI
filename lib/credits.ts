import { supabaseAdmin } from "./supabase-server";

// Server-side credit helpers. Never call these from a client component —
// they use the service role key and bypass RLS.

export async function getCredits(userId: string): Promise<number> {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("profiles")
    .select("credits")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data?.credits ?? 0;
}

export async function hasCredits(userId: string): Promise<boolean> {
  return (await getCredits(userId)) >= 1;
}

export async function deductCredit(userId: string): Promise<number> {
  const admin = supabaseAdmin();
  const current = await getCredits(userId);
  if (current < 1) throw new Error("no_credits");
  const next = current - 1;
  const { error } = await admin
    .from("profiles")
    .update({ credits: next })
    .eq("id", userId);
  if (error) throw error;
  return next;
}

export async function addCredits(userId: string, amount: number): Promise<number> {
  const admin = supabaseAdmin();
  const current = await getCredits(userId);
  const next = current + amount;
  const { error } = await admin
    .from("profiles")
    .update({ credits: next })
    .eq("id", userId);
  if (error) throw error;
  return next;
}
