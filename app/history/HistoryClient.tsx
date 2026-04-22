"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ResultCard } from "@/components/ResultCard";

interface Row {
  id: string;
  prospect_name: string | null;
  prospect_company: string | null;
  prospect_title: string | null;
  linkedin_url: string | null;
  lines: { tone: string; line: string }[];
  created_at: string;
}

export function HistoryClient({ rows }: { rows: Row[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (!rows.length) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          No generations yet. Head to the dashboard to create your first one.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((r) => {
        const open = openId === r.id;
        return (
          <Card key={r.id}>
            <CardContent className="p-0">
              <button
                onClick={() => setOpenId(open ? null : r.id)}
                className="flex w-full items-center gap-3 p-4 text-left hover:bg-accent"
              >
                {open ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
                <div className="flex-1 text-sm">
                  <div className="font-medium">
                    {r.prospect_name ?? "Unknown"}
                    {r.prospect_company ? ` — ${r.prospect_company}` : ""}
                  </div>
                  <div className="text-muted-foreground">
                    {new Date(r.created_at).toLocaleString()}
                  </div>
                </div>
              </button>
              {open && (
                <div className="grid gap-3 border-t p-4 sm:grid-cols-2">
                  {r.lines.map((l, i) => (
                    <ResultCard key={i} tone={l.tone} line={l.line} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
