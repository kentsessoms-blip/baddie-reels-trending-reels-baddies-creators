import React from "react";
import { ShieldAlert, ArrowLeft, Loader2 } from "lucide-react";

// Client-side "Adults only (18+)" overlay. Shown before any profile content
// when the creator has enabled the adults_only toggle. Confirmation is
// remembered for the browser session only (sessionStorage), per spec. This is
// a soft client gate, distinct from the server-enforced is_age_restricted flow.
export default function AdultsOnlyOverlay({ profile, onEnter, onLeave }) {
  return (
    <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white px-6" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-fuchsia-500/25 to-pink-500/5 grid place-items-center ring-1 ring-fuchsia-400/25">
          <ShieldAlert className="h-8 w-8 text-fuchsia-300" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-fuchsia-300/80">Adults only</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">This profile is for adults only</h1>
        <p className="mt-3 text-sm text-white/55 leading-relaxed">
          You must be 18 or older to view @{profile.username}'s Baddie Profile. Please confirm your age to continue.
        </p>
        <div className="mt-7 space-y-2.5">
          <button
            onClick={onEnter}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 font-bold transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            I am 18 or older — Enter
          </button>
          <button
            onClick={onLeave}
            className="w-full py-3.5 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <ArrowLeft className="inline mr-1.5 h-4 w-4" /> Leave
          </button>
        </div>
        <p className="mt-6 text-[11px] text-white/30 leading-relaxed">
          This is a self-declaration, not age verification. It confirms your choice for this browser session only.
        </p>
      </div>
    </div>
  );
}