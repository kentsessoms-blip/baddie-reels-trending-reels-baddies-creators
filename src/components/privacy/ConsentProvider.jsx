import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  applyConsentMode,
  buildDecision,
  clearNonEssentialCookies,
  CONSENT_CHANGED_EVENT,
  CONSENT_POLICY_VERSION,
  ensureVisitorId,
  readConsent,
  unloadDeniedScripts,
  writeConsent,
} from "@/lib/consent";

const ConsentContext = createContext(null);

// Holds the visitor's choice for the whole app, applies it to Consent Mode and
// records every decision server-side. The saved choice is the single source of
// truth for anything optional.
export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(() => readConsent());
  const [bannerOpen, setBannerOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  useEffect(() => {
    const initial = readConsent();
    ensureVisitorId();
    applyConsentMode(initial);
    if (!initial.decided) {
      const timer = window.setTimeout(() => setBannerOpen(true), 700);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const sync = () => setConsent(readConsent());
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const record = useCallback((next, source) => {
    const visitorId = ensureVisitorId();
    if (!visitorId) return;
    base44.functions
      .invoke("recordConsent", {
        visitor_id: visitorId,
        analytics: next.analytics,
        advertising: next.advertising,
        choice: next.choice,
        policy_version: CONSENT_POLICY_VERSION,
        page: window.location.pathname,
        locale: next.locale,
        source,
      })
      .catch(() => {});
  }, []);

  const commit = useCallback(
    (next, source) => {
      writeConsent(next);
      setConsent(next);
      applyConsentMode(next);
      unloadDeniedScripts(next);
      if (!next.analytics && !next.advertising) clearNonEssentialCookies();
      record(next, source);
      setBannerOpen(false);
      setCustomizeOpen(false);
    },
    [record],
  );

  const acceptAll = useCallback(
    (source = "banner") => commit(buildDecision({ analytics: true, advertising: true, locale: consent.locale }), source),
    [commit, consent.locale],
  );

  const essentialsOnly = useCallback(
    (source = "banner") => commit(buildDecision({ analytics: false, advertising: false, locale: consent.locale }), source),
    [commit, consent.locale],
  );

  const saveCustom = useCallback(
    ({ analytics, advertising, locale, source = "customize" }) =>
      commit(buildDecision({ analytics, advertising, locale: locale || consent.locale }), source),
    [commit, consent.locale],
  );

  const withdraw = useCallback(
    () => commit(buildDecision({ choice: "withdraw", locale: consent.locale }), "privacy_center"),
    [commit, consent.locale],
  );

  const setLocale = useCallback(
    (locale) => {
      const next = { ...readConsent(), locale };
      writeConsent(next);
      setConsent(next);
    },
    [],
  );

  const value = useMemo(
    () => ({
      consent,
      locale: consent.locale || "en",
      decided: consent.decided,
      bannerOpen,
      customizeOpen,
      openBanner: () => setBannerOpen(true),
      openCustomize: () => setCustomizeOpen(true),
      // Closing the dialog without choosing brings the banner back, so a
      // visitor can never end up with no way to make a choice.
      closeCustomize: () => {
        setCustomizeOpen(false);
        if (!readConsent().decided) setBannerOpen(true);
      },
      acceptAll,
      essentialsOnly,
      saveCustom,
      withdraw,
      setLocale,
    }),
    [consent, bannerOpen, customizeOpen, acceptAll, essentialsOnly, saveCustom, withdraw, setLocale],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  return useContext(ConsentContext);
}