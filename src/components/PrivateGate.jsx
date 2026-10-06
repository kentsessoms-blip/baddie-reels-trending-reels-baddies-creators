import React, { useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Private-profile gate. Replaces the former client-side plaintext-password
// comparison. The stored password is never sent to the browser; verification
// happens server-side via verifyProfileAccess. On success, the page reloads so
// getPublicProfile returns the full safe projection.
export default function PrivateGate({ profile, viewer, onGranted }) {
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (verifying) return;
    setPwError("");
    setVerifying(true);
    try {
      const res = await base44.functions.invoke("verifyProfileAccess", {
        username: profile.username,
        password: pwInput,
      });
      if (res.data?.granted) {
        // Signed, profile-bound, 1-hour grant. Visitor view only; never ownership.
        if (res.data.access_grant) sessionStorage.setItem(`baddie_grant_${profile.username.toLowerCase()}`, res.data.access_grant);
        onGranted?.();
      } else {
        setPwError("Wrong password");
      }
    } catch {
      setPwError("Unable to verify access right now.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center text-white px-6" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${(profile.theme_color || "#ec4899")}22, transparent 60%), linear-gradient(180deg,#0c0c14,#07070b)` }}>
      <div className="w-full max-w-sm text-center">
        <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10 shadow-lg shadow-fuchsia-500/20">
          {profile.display_name?.[0]?.toUpperCase()}
        </div>
        <h1 className="mt-4 text-xl font-bold flex items-center justify-center gap-1.5">
          {profile.display_name} <Lock className="w-4 h-4 text-white/40" />
        </h1>
        <p className="text-white/50 text-sm mt-1">This profile is private. Sign in with an approved email or enter the password.</p>
        {!viewer && <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-5 w-full py-3 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">Sign in to request access</button>}
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <input
            type="password"
            value={pwInput}
            onChange={(e) => setPwInput(e.target.value)}
            placeholder="Password"
            disabled={verifying}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-fuchsia-500 focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          />
          {pwError && <p className="text-red-400 text-sm">{pwError}</p>}
          <button type="submit" disabled={verifying || !pwInput} className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 font-semibold transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 disabled:opacity-50">
            {verifying ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Unlock"}
          </button>
        </form>
      </div>
    </div>
  );
}