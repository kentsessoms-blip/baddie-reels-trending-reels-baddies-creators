import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PrivacyConsentPanel from "@/components/privacy/PrivacyConsentPanel";
import PrivacyDataPanel from "@/components/privacy/PrivacyDataPanel";
import PrivacyDeletionPanel from "@/components/privacy/PrivacyDeletionPanel";
import CookieSettingsLink from "@/components/privacy/CookieSettingsLink";

// Signed-in Privacy Center: what is stored, change consent, export, delete.
export default function PrivacyCenter() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("getMyPrivacyData", {});
      setData(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || "Your privacy data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-[#0b0b10] pb-16 text-white">
      <div className="mx-auto w-full max-w-2xl px-4 pt-6">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/60 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to your studio
        </Link>

        <header className="mt-4 flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[0.04]">
            <ShieldCheck className="h-5 w-5 text-[#fa2d9b]" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold leading-tight">Privacy Center</h1>
            <p className="mt-1 text-[13px] leading-snug text-white/60">
              Your data, your choices. Change consent at any time, take a copy of everything, or close your account.
            </p>
          </div>
        </header>

        {loading ? <p className="mt-8 text-[13px] text-white/60">Loading your privacy details…</p> : null}
        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-[13px] text-rose-200">
            {error}
            <button type="button" onClick={load} className="ml-2 underline">Try again</button>
          </div>
        ) : null}

        {data && !loading ? (
          <div className="mt-6 space-y-4">
            <PrivacyConsentPanel />
            <PrivacyDataPanel data={data} />
            <PrivacyDeletionPanel deletion={data.deletion} retentionNote={data.retention_note} onChanged={load} />

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <h2 className="text-base font-bold text-white">Your consent history</h2>
              {data.consent?.history?.length ? (
                <ul className="mt-2 divide-y divide-white/10">
                  {data.consent.history.map((row) => (
                    <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[12px]">
                      <span className="text-white/70">
                        {row.choice === "accept_all" ? "Accept all" : row.choice === "custom" ? "Custom" : row.choice === "withdraw" ? "Withdrawn" : "Essentials only"}
                        <span className="text-white/40"> · {row.page || "/"}</span>
                      </span>
                      <span className="text-white/45">{row.created_date ? new Date(row.created_date).toLocaleString() : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-white/55">No saved choice yet. Only essentials are in use.</p>
              )}
            </section>

            <p className="flex flex-wrap items-center gap-3 text-[12px] text-white/45">
              <CookieSettingsLink className="underline hover:text-white" />
              <Link to="/privacy-policy" className="underline hover:text-white">Privacy Policy</Link>
              <Link to="/terms-of-use" className="underline hover:text-white">Terms of Use</Link>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}