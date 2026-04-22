import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser-safe client. Importing this from a client component must NOT pull in
// any server-only modules (like next/headers), so the server clients live in
// lib/supabase-server.ts instead.
export function supabaseBrowser() {
  return createBrowserClient(url, anonKey);
}
