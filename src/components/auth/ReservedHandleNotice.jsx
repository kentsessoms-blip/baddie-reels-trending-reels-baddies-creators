import React from "react";
import { LockKeyhole } from "lucide-react";

export default function ReservedHandleNotice() {
  return (
    <aside aria-label="Reserved handles" className="flex items-start gap-3 rounded-xl border border-africa-pink/20 bg-africa-pink/5 p-4 text-foreground">
      <LockKeyhole aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-africa-pink" />
      <div className="min-w-0 space-y-1">
        <h2 className="text-sm font-semibold">Reserved by BaddieLink</h2>
        <p className="text-xs leading-5 text-muted-foreground">
          Handles such as <strong className="font-semibold text-foreground">@baddie</strong> are reserved by BaddieLink and cannot be claimed. You’ll claim your own free handle after sign-up.
        </p>
      </div>
    </aside>
  );
}