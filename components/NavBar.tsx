import Link from "next/link";
import { Sparkles } from "lucide-react";

export function NavBar({ right }: { right?: React.ReactNode }) {
  return (
    <nav className="sticky top-0 z-40 border-b bg-[#0a0a0a] text-white">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-5 w-5" />
          PitchPersonal
        </Link>
        <div className="flex items-center gap-4 text-sm">{right}</div>
      </div>
    </nav>
  );
}
