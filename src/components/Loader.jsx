import React from "react";
import { Loader2 } from "lucide-react";

export default function Loader() {
  return <div role="status" aria-live="polite" className="grid min-h-[60dvh] place-items-center bg-background text-foreground">
    <Loader2 className="h-8 w-8 animate-spin motion-reduce:animate-none" aria-hidden="true" />
    <span className="sr-only">Loading page…</span>
  </div>;
}