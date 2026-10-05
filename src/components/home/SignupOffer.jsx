import React from "react";
import { Link } from "react-router-dom";

// Homepage signup offer. Both CTAs route to the existing /register flow — the
// 14-day Premium trial is granted automatically on signup (Start Premium Trial
// workflow), so "Try Premium Free" and "Sign Up Free" share the same route.
// The 14-day limit sits directly under the primary CTA, never buried.
export default function SignupOffer() {
  return (
    <div className="signup-offer">
      <div className="signup-offer-row">
        <div className="signup-offer-col">
          <Link to="/register" className="bt-pill bt-large bt-primary-cta">Try Premium&nbsp;<strong className="text-signup-free font-black">Free</strong></Link>
          <p className="signup-offer-disclosure"><strong className="text-signup-free font-black">Free</strong> for 14 days. Premium is $10/month after the trial.</p>
        </div>
        <div className="signup-offer-col">
          <Link to="/register" className="bt-outline bt-large">Sign Up&nbsp;<strong className="text-signup-free font-black">Free</strong></Link>
          <p className="signup-offer-subtext">Choose the <strong className="text-signup-free font-black">Free</strong> plan.</p>
        </div>
      </div>
      <Link to="/pricing" className="signup-offer-compare">Compare plans</Link>
    </div>
  );
}