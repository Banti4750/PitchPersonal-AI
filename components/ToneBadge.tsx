import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";

const TONE_STYLES: Record<string, { label: string; className: string }> = {
  compliment: {
    label: "Compliment",
    className: "bg-green-100 text-green-800 border-green-200",
  },
  shared_pain: {
    label: "Shared pain",
    className: "bg-orange-100 text-orange-800 border-orange-200",
  },
  curiosity: {
    label: "Curiosity",
    className: "bg-purple-100 text-purple-800 border-purple-200",
  },
  value_driven: {
    label: "Value driven",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  casual: {
    label: "Casual",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
};

export function ToneBadge({ tone }: { tone: string }) {
  const style = TONE_STYLES[tone] ?? {
    label: tone,
    className: "bg-slate-100 text-slate-800 border-slate-200",
  };
  return <Badge className={cn(style.className)}>{style.label}</Badge>;
}
