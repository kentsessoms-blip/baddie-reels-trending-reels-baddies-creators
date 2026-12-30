import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useConsent } from "@/components/privacy/ConsentProvider";
import { consentCopy } from "@/components/privacy/consentCopy";
import { CONSENT_LANGUAGES } from "@/lib/consent";

// The Customize step. Both optional categories start off and stay off until the
// visitor turns them on; saving with both off is a valid decline.
export default function ConsentCustomize() {
  const { customizeOpen, closeCustomize, consent, locale, saveCustom, setLocale } = useConsent();
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const t = consentCopy(locale);

  useEffect(() => {
    if (!customizeOpen) return;
    setAnalytics(consent.analytics === true);
    setAdvertising(consent.advertising === true);
  }, [customizeOpen, consent.analytics, consent.advertising]);

  return (
    <Dialog open={customizeOpen} onOpenChange={(open) => { if (!open) closeCustomize(); }}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-24px)] max-w-md overflow-y-auto rounded-2xl border-white/15 bg-[#0b0b10] p-5 text-white">
        <DialogHeader>
          <DialogTitle className="text-left text-lg font-bold">{t.title}</DialogTitle>
          <DialogDescription className="text-left text-[13px] leading-snug text-white/60">{t.intro}</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div>
              <p className="text-sm font-semibold">{t.essentialLabel}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-white/55">{t.essentialNote}</p>
            </div>
            <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white/70">
              On
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div>
              <Label htmlFor="consent-analytics" className="text-sm font-semibold">{t.analyticsLabel}</Label>
              <p className="mt-0.5 text-[12px] leading-snug text-white/55">{t.analyticsNote}</p>
            </div>
            <Switch id="consent-analytics" checked={analytics} onCheckedChange={setAnalytics} />
          </div>

          <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div>
              <Label htmlFor="consent-advertising" className="text-sm font-semibold">{t.advertisingLabel}</Label>
              <p className="mt-0.5 text-[12px] leading-snug text-white/55">{t.advertisingNote}</p>
            </div>
            <Switch id="consent-advertising" checked={advertising} onCheckedChange={setAdvertising} />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <Label htmlFor="consent-language" className="text-sm font-semibold">{t.language}</Label>
            <select
              id="consent-language"
              value={locale}
              onChange={(event) => setLocale(event.target.value)}
              className="h-9 rounded-lg border border-white/20 bg-[#0b0b10] px-2 text-[13px] text-white"
            >
              {CONSENT_LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>{language.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveCustom({ analytics, advertising, locale })}
            className="min-h-10 rounded-full bg-white px-4 text-[13px] font-bold text-[#0b0b10] transition hover:bg-white/90"
          >
            {t.save}
          </button>
          <button
            type="button"
            onClick={() => saveCustom({ analytics: false, advertising: false, locale, source: "customize" })}
            className="min-h-10 rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white/85 transition hover:border-white/50 hover:text-white"
          >
            {t.essentials}
          </button>
        </div>

        <p className="mt-3 flex items-center gap-3 text-[11px] text-white/50">
          <Link to="/privacy-policy" className="underline-offset-2 hover:text-white hover:underline">{t.privacy}</Link>
          <Link to="/terms-of-use" className="underline-offset-2 hover:text-white hover:underline">{t.terms}</Link>
        </p>
      </DialogContent>
    </Dialog>
  );
}