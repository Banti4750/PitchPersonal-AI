"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

export function UpgradeModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>You&apos;re out of credits</DialogTitle>
          <DialogDescription>
            Grab a pack to keep generating personalized openers. Starter packs begin at $19.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Later
          </Button>
          <Button asChild>
            <Link href="/pricing">Buy credits</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
