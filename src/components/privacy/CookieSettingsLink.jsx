import React from "react";
import { useConsent } from "@/components/privacy/ConsentProvider";
import { consentCopy } from "@/components/privacy/consentCopy";

// The link that reopens the choices from a footer or a menu, at any time.
export default function CookieSettingsLink({ className = "", label }) {
  const consent = useConsent();
  if (!consent) return null;
  const { openCustomize, openBanner, decided, locale } = consent;
  const t = consentCopy(locale);
  return (
    <button
      type="button"
      className={className}
      onClick={() => (decided ? openCustomize() : openBanner())}
    >
      {label || t.settings}
    </button>
  );
}