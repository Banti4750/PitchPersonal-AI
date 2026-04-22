import { redirect } from "next/navigation";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { supabaseServer } from "@/lib/supabase-server";
import { SettingsClient } from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, company, icp")
    .eq("id", user.id)
    .single();

  return (
    <>
      <NavBar
        right={
          <Link href="/dashboard" className="text-white/80 hover:text-white">
            Dashboard
          </Link>
        }
      />
      <main className="container py-10">
        <h1 className="mb-6 text-2xl font-semibold">Settings</h1>
        <SettingsClient
          initial={{
            full_name: profile?.full_name ?? "",
            company: profile?.company ?? "",
            icp: profile?.icp ?? "",
          }}
        />
      </main>
    </>
  );
}
