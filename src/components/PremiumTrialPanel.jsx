import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Clock3, Loader2, ArrowRight } from "lucide-react";
import { TRIAL_HEADLINE, TRIAL_DISCLOSURE, trialDaysLabel, formatTrialDate } from "@/lib/premiumTrialCopy";

// Member-facing Premium trial status: live countdown, expiry date, upgrade CTA
// and honest post-expiry status. Every number here comes from the server
// entitlement payload (server clock), never from browser time.
export default function PremiumTrialPanel({ entitlement, activating, onActivate, onUpgrade }) {
  if (!entitlement || entitlement.source === "paid") return null;
  const trial = entitlement.trial;

  if (entitlement.premium && trial?.active) {
    return (
      <div className="rounded-2xl border border-fuchsia-500/30 bg-gradient-to-br from-fuchsia-600/20 to-pink-500/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-fuchsia-200/80">Premium trial active</p>
            <h2 className="mt-1 text-lg font-bold">14 days of Premium on the house</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70">
              <span className="inline-flex items-center gap-1.5"><Clock3 className="w-3.5 h-3.5 text-fuchsia-300" /> {trialDaysLabel(trial.days_left)}</span>
              <span>Ends {formatTrialDate(trial.ends_at)}</span>
              <span className="text-white/45">No card on file · no automatic charge</span>
            </p>
          </div>
          <Button onClick={onUpgrade} className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
            Unlock Premium <ArrowRight className="ml-1 w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    );
  }

  if (trial && !trial.active) {
    return (
      <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
        <p className="text-xs uppercase tracking-widest text-white/45">Trial ended</p>
        <h2 className="mt-1 text-lg font-bold">Your Premium trial ended {formatTrialDate(trial.ends_at)}</h2>
        <p className="mt-1 text-xs text-white/60 leading-relaxed">
          You are on the Free plan — your profile, links, photos, analytics and QR/NFC codes are all still here and still work.
          Premium themes and Pro link extras are paused until you upgrade.
        </p>
        <Button onClick={onUpgrade} variant="outline" className="mt-3 rounded-full bg-transparent border-white/20 text-white hover:bg-white/10">
          Upgrade to Premium
        </Button>
      </div>
    );
  }

  if (!entitlement.eligible_for_trial) return null;

  return (
    <div className="rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 p-5">
      <h2 className="text-lg font-bold">{TRIAL_HEADLINE}</h2>
      <p className="mt-2 text-xs text-white/60 leading-relaxed">{TRIAL_DISCLOSURE}</p>
      <Button onClick={onActivate} disabled={activating} className="mt-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
        {activating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="mr-1.5 w-4 h-4" /> Start my 14-day Premium trial</>}
      </Button>
    </div>
  );
}