import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useConsent } from "@/components/privacy/ConsentProvider";
import { consentCopy } from "@/components/privacy/consentCopy";

// Two lines of text, one click each way out. Accept and decline carry the same
// weight, and nothing optional is pre-ticked. The page is padded by the bar's
// real height, so it never covers a profile card or a tap target.
export default function ConsentBanner() {
  const { bannerOpen, customizeOpen, consent, acceptAll, essentialsOnly, openCustomize } = useConsent();
  const barRef = useRef(null);
  const t = consentCopy(consent.locale);
  // The customize dialog takes over while it is open; the bar steps aside so it
  // can never sit on top of the dialog.
  const visible = bannerOpen && !customizeOpen;

  useEffect(() => {
    if (!visible) return undefined;
    const node = barRef.current;
    const apply = () => {
      document.body.style.paddingBottom = node ? `${node.offsetHeight + 8}px` : "0px";
    };
    apply();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    if (node && observer) observer.observe(node);
    window.addEventListener("resize", apply);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", apply);
      document.body.style.paddingBottom = "";
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={barRef}
      role="dialog"
      aria-label={t.title}
      aria-live="polite"
      data-consent-banner
      className="fixed inset-x-0 bottom-0 z-[9999] px-3 pb-3 pt-2 sm:px-4"
    >
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/15 bg-[#0b0b10] px-3 py-3 shadow-[0_18px_60px_rgba(0,0,0,0.65)] sm:px-4">
        <p className="text-[12px] leading-snug text-white/85 sm:text-[13px]">{t.message}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => acceptAll("banner")}
            className="min-h-9 rounded-full bg-white px-3.5 text-[12px] font-bold text-[#0b0b10] transition hover:bg-white/90"
          >
            {t.acceptAll}
          </button>
          <button
            type="button"
            onClick={() => essentialsOnly("banner")}
            className="min-h-9 rounded-full bg-white px-3.5 text-[12px] font-bold text-[#0b0b10] transition hover:bg-white/90"
          >
            {t.essentials}
          </button>
          <button
            type="button"
            onClick={openCustomize}
            className="min-h-9 rounded-full border border-white/25 px-3.5 text-[12px] font-semibold text-white/85 transition hover:border-white/50 hover:text-white"
          >
            {t.customize}
          </button>
          <span className="ml-auto flex items-center gap-3 text-[11px] text-white/55">
            <Link to="/privacy-policy" className="underline-offset-2 hover:text-white hover:underline">{t.privacy}</Link>
            <Link to="/terms-of-use" className="underline-offset-2 hover:text-white hover:underline">{t.terms}</Link>
          </span>
        </div>
      </div>
    </div>
  );
}