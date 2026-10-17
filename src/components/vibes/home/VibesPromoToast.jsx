import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X, Sparkles } from "lucide-react";

export default function VibesPromoToast({ user }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const cta = user ? "/pricing" : "/register";
  return <div className="vp-promo-toast">
    <Sparkles className="vp-promo-toast-icon" />
    <div className="vp-promo-toast-body">
      <p className="vp-promo-toast-title">BaddieVibes Premium</p>
      <p className="vp-promo-toast-text">First 1,000 members get a 30-day free trial</p>
      <Link to={cta} className="vp-promo-toast-cta">Claim</Link>
    </div>
    <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss" className="vp-promo-toast-close"><X className="h-4 w-4" /></button>
  </div>;
}