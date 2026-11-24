import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X, Sparkles } from "lucide-react";

export default function VibesPromoToast({ user }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  // No availability count is shown anywhere: there is no real member count to
  // draw one from, so the offer never states how many claims are left.
  const cta = "/vibes-trial";
  return <div className="vp-promo-toast">
    <Sparkles className="vp-promo-toast-icon" />
    <div className="vp-promo-toast-body">
      <p className="vp-promo-toast-title">Baddie Reels Premium</p>
      <p className="vp-promo-toast-text">30 days of Baddie Reels Premium free · Limited launch offer</p>
      <Link to={cta} className="vp-promo-toast-cta">See trial</Link>
    </div>
    <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss" className="vp-promo-toast-close"><X className="h-4 w-4" /></button>
  </div>;
}