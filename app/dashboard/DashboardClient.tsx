"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { GenerateForm } from "@/components/GenerateForm";

interface Props {
  initialCredits: number;
  sender: { name: string; company: string; icp: string };
  showSuccessToast: boolean;
}

export function DashboardClient({ initialCredits, sender, showSuccessToast }: Props) {
  const [toast, setToast] = useState(showSuccessToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <>
      {toast && (
        <div className="mb-6 flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4" />
          Credits added! Welcome back.
        </div>
      )}
      <GenerateForm initialSender={sender} initialCredits={initialCredits} />
    </>
  );
}
