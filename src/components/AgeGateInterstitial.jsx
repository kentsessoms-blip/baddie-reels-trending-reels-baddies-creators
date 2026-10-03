import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { ShieldAlert, Loader2, ArrowLeft } from "lucide-react";

// Age-restricted content interstitial. Shown before any profile body, media,
// links, or contact details are exposed on an 18+ profile.
//
// "I'm over 18" records a session self-attestation (NOT age verification) and
// reloads to unlock the profile for this session only.
// "I'm under 18" refuses access and sends the visitor to a safe page.
// If the profile requires verified age, self-attestation is intentionally
// disabled and the visitor is told the content is unavailable.
export default function AgeGateInterstitial({ profile, onAttested }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirmOver18 = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("attestAge", { username: profile.username });
      if (res.data?.error === "requires_verified_age") {
        setError("This profile requires verified age and isn't available yet.");
        return;
      }
      if (!res.data?.age_token) {
        setError(res.data?.error || "Could not continue. Please try again.");
        return;
      }
      localStorage.setItem(`baddie_age_token_${profile.username}`, res.data.age_token);
      onAttested?.();
    } catch (e) {
      setError("Could not continue. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white px-6" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-rose-500/25 to-rose-500/5 grid place-items-center ring-1 ring-rose-400/20">
          <ShieldAlert className="h-8 w-8 text-rose-300" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-rose-300/80">Age-restricted content</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Are you 18 or older?</h1>
        <p className="mt-3 text-sm text-white/55 leading-relaxed">
          This Baddie Profile is marked 18+. Please confirm your age to continue.
        </p>

        {profile.requires_verified_age ? (
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-white/70 leading-relaxed">
              This content requires verified age. Self-confirmation isn't enough, so it's not available yet.
            </p>
            <button onClick={leave} className="mt-4 w-full py-3 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400">
              <ArrowLeft className="inline mr-1.5 h-4 w-4" /> Back to safety
            </button>
          </div>
        ) : (
          <div className="mt-7 space-y-2.5">
            <button
              onClick={confirmOver18}
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 font-bold transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {busy ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "I'm 18 or older — continue"}
            </button>
            <button
              onClick={leave}
              disabled={busy}
              className="w-full py-3.5 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              I'm under 18 — leave
            </button>
          </div>
        )}

        <p className="mt-6 text-[11px] text-white/30 leading-relaxed">
          This is a self-declaration, not age verification. It confirms your choice for this session only and is not proof of age.
        </p>
        {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
      </div>
    </div>
  );
}