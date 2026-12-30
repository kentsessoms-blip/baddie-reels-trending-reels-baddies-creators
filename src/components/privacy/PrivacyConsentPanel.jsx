import React, { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useConsent } from "@/components/privacy/ConsentProvider";

const CHOICE_LABEL = {
  accept_all: "Analytics and advertising allowed",
  essentials_only: "Essentials only",
  custom: "Custom choice",
  withdraw: "Consent withdrawn",
};

// Changing consent from the Privacy Center. Every save writes a new record, so
// the history keeps both the old and the new decision.
export default function PrivacyConsentPanel() {
  const { consent, acceptAll, essentialsOnly, saveCustom, withdraw } = useConsent();
  const [analytics, setAnalytics] = useState(consent.analytics === true);
  const [advertising, setAdvertising] = useState(consent.advertising === true);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    setAnalytics(consent.analytics === true);
    setAdvertising(consent.advertising === true);
  }, [consent.analytics, consent.advertising]);

  const save = () => {
    saveCustom({ analytics, advertising, source: "privacy_center" });
    setSaved("Saved. Your new choice applies right away.");
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-white">Cookie and tracking consent</h2>
        <span className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
          {CHOICE_LABEL[consent.choice] || "Essentials only"}
        </span>
      </div>
      <p className="mt-1 text-[13px] leading-snug text-white/60">
        {consent.decided
          ? "Nothing optional is on unless you turn it on here."
          : "You have not chosen yet, so only essential storage is in use."}
      </p>

      <div className="mt-4 space-y-3">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 p-3">
          <div>
            <p className="text-sm font-semibold text-white">Essential</p>
            <p className="mt-0.5 text-[12px] leading-snug text-white/55">Sign-in, security and your saved choice. Always on.</p>
          </div>
          <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white/70">On</span>
        </div>

        <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 p-3">
          <div>
            <Label htmlFor="pc-analytics" className="text-sm font-semibold text-white">Analytics</Label>
            <p className="mt-0.5 text-[12px] leading-snug text-white/55">Counts page views and which features get used.</p>
          </div>
          <Switch id="pc-analytics" checked={analytics} onCheckedChange={setAnalytics} />
        </div>

        <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 p-3">
          <div>
            <Label htmlFor="pc-advertising" className="text-sm font-semibold text-white">Advertising</Label>
            <p className="mt-0.5 text-[12px] leading-snug text-white/55">Lets ad tools measure and personalise campaigns.</p>
          </div>
          <Switch id="pc-advertising" checked={advertising} onCheckedChange={setAdvertising} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={save} className="min-h-10 rounded-full bg-white px-4 text-[13px] font-bold text-[#0b0b10] hover:bg-white/90">
          Save choices
        </button>
        <button type="button" onClick={() => { acceptAll("privacy_center"); setSaved("Saved. Analytics and advertising are on."); }} className="min-h-10 rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white/85 hover:border-white/50 hover:text-white">
          Accept all
        </button>
        <button type="button" onClick={() => { essentialsOnly("privacy_center"); setSaved("Saved. Only essentials are on."); }} className="min-h-10 rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white/85 hover:border-white/50 hover:text-white">
          Essentials only
        </button>
        <button type="button" onClick={() => { withdraw(); setSaved("Consent withdrawn and optional cookies cleared."); }} className="min-h-10 rounded-full border border-rose-400/40 px-4 text-[13px] font-semibold text-rose-200 hover:border-rose-300 hover:text-rose-100">
          Withdraw consent
        </button>
      </div>
      {saved ? <p className="mt-2 text-[12px] text-emerald-300">{saved}</p> : null}
      <p className="mt-3 text-[11px] leading-snug text-white/40">
        Withdrawing stops analytics and advertising going forward and deletes the optional cookies already set in this browser.
      </p>
    </section>
  );
}