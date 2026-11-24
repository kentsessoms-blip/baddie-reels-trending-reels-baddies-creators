import React from "react";
import { Link } from "react-router-dom";
import { Clapperboard, ShieldAlert, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { gateCopy } from "@/lib/shorts";

// Honest access state for Baddie Reels.
//
// When the feature isn't released, viewers get a clear "coming soon / private
// testing" panel — never a simulated feed, sample videos or invented counts.
// Technical release blockers are shown only to admins, because they name
// internal configuration.
const PRE_RELEASE = ["coming_soon", "shorts_disabled", "limited_testing", "age_assurance_required"];

export default function ShortsGateNotice({ access, loading, reasonOverride }) {
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-white/60">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-fuchsia-400" />
        Checking access…
      </div>
    );
  }

  const reason = reasonOverride || access?.entitlement?.reason;
  const isAdmin = !!access?.entitlement?.is_admin;
  const copy = gateCopy(reason);
  const comingSoon = PRE_RELEASE.includes(reason);
  const signedOut = reason === "not_signed_in";
  const blockers = isAdmin ? access?.blocking_reasons || [] : [];

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-14 text-center text-white">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10">
        {comingSoon || signedOut ? <Clapperboard className="h-6 w-6 text-fuchsia-300" /> : <ShieldAlert className="h-6 w-6 text-fuchsia-300" />}
      </div>

      <h1 className="font-heading text-2xl font-bold tracking-tight">
        {comingSoon ? "Baddie Reels is coming soon" : copy.title}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/70">
        {comingSoon
          ? "Baddie Reels, built into the same BaddieLink account and the same creator profile. It's in private testing, so nothing is published here yet."
          : copy.body}
      </p>

      {comingSoon && (
        <p className="mx-auto mt-3 max-w-md text-xs text-white/50">
          When it launches, Baddie Reels you aren't authorized to see simply won't appear — profile privacy and private contact
          details stay exactly as they are today.
        </p>
      )}

      {!!blockers.length && (
        <div className="mt-6 text-left">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/40">
            <Lock className="h-3 w-3" /> Admin: release blockers
          </p>
          <ul className="space-y-2 text-xs text-white/60">
            {blockers.map((line) => (
              <li key={line} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">{line}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {signedOut ? (
          <button
            type="button"
            onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
            className="inline-flex min-h-[44px] items-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white hover:bg-fuchsia-400"
          >
            Sign in
          </button>
        ) : null}
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white/90 hover:border-fuchsia-400/60 hover:text-fuchsia-200"
        >
          Back to BaddieLink
        </Link>
        {isAdmin && (
          <Link
            to="/admin?tab=shorts"
            className="inline-flex min-h-[44px] items-center rounded-full bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/15"
          >
            Baddie Reels moderation
          </Link>
        )}
      </div>
    </div>
  );
}