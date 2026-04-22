import { redirect } from "next/navigation";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase-server";
import { NavBar } from "@/components/NavBar";
import { HistoryClient } from "./HistoryClient";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("generations")
    .select("id, prospect_name, prospect_company, prospect_title, linkedin_url, lines, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <>
      <NavBar
        right={
          <>
            <Link href="/dashboard" className="text-white/80 hover:text-white">
              Dashboard
            </Link>
            <Link href="/settings" className="text-white/80 hover:text-white">
              Settings
            </Link>
          </>
        }
      />
      <main className="container py-10">
        <h1 className="mb-6 text-2xl font-semibold">History</h1>
        <HistoryClient rows={data ?? []} />
      </main>
    </>
  );
}
