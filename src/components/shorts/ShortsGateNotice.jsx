import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { gateCopy } from "@/lib/shorts";

// Honest, non-decorative state panel: shows exactly why Shorts is closed and
// what still has to happen. Admins get the moderation console link.
export default function ShortsGateNotice({ access, loading }) {
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-white/60">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-fuchsia-400" />
        Checking access…
      </div>
    );
  }

  const copy = gateCopy(access?.entitlement?.reason);
  const blockers = access?.blocking_reasons || [];

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-14 text-center text-white">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10">
        <ShieldAlert className="h-6 w-6 text-fuchsia-300" />
      </div>
      <h1 className="font-heading text-2xl font-bold tracking-tight">{copy.title}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/70">{copy.body}</p>

      {!!blockers.length && (
        <ul className="mx-auto mt-6 space-y-2 text-left text-xs text-white/60">
          {blockers.map((line) => (
            <li key={line} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              {line}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-white/40">
        Mux: {access?.mux?.configured ? "configured" : "not configured"}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white/90 hover:border-fuchsia-400/60 hover:text-fuchsia-200"
        >
          Back to BaddieLink
        </Link>
        {access?.entitlement?.is_admin && (
          <Link
            to="/admin?tab=shorts"
            className="inline-flex min-h-[44px] items-center rounded-full bg-fuchsia-500 px-5 text-sm font-bold text-white hover:bg-fuchsia-400"
          >
            Open Shorts moderation
          </Link>
        )}
      </div>
    </div>
  );
}