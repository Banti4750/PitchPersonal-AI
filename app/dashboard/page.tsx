import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { supabaseServer } from "@/lib/supabase-server";
import { DashboardClient } from "./DashboardClient";
import { NavBar } from "@/components/NavBar";
import { CreditBadge } from "@/components/CreditBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { success?: string };
}) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, company, icp, credits")
    .eq("id", user.id)
    .single();

  if (!profile?.full_name || !profile?.company) {
    redirect("/onboarding");
  }

  return (
    <>
      <NavBar
        right={
          <>
            <Link href="/history" className="text-white/80 hover:text-white">
              History
            </Link>
            <Link href="/settings" className="text-white/80 hover:text-white">
              Settings
            </Link>
            <CreditBadge
              credits={profile?.credits ?? 0}
              className="border-white/30 text-white"
            />
            <Button asChild size="sm" variant="secondary">
              <Link href="/pricing">Buy credits</Link>
            </Button>
          </>
        }
      />
      <main className="container py-10">
        <DashboardClient
          initialCredits={profile?.credits ?? 0}
          sender={{
            name: profile?.full_name ?? "",
            company: profile?.company ?? "",
            icp: profile?.icp ?? "",
          }}
          showSuccessToast={searchParams?.success === "true"}
        />
      </main>
    </>
  );
}
