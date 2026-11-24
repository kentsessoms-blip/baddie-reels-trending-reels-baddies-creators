import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

export default function VibesPremiumCard({ user }) {
  return <div className="py-6">
    <Lock className="mb-4 h-7 w-7 text-vibes-pink" />
    <h3 className="font-vibes-display text-3xl font-bold">Go Premium</h3>
    <p className="mt-3 text-sm font-bold">Baddie Reels is a Premium feature</p>
    <ul className="mt-4 space-y-2 text-sm text-vibes-paper/80">
      <li>A Baddie Reels strip on your profile, above your links</li>
      <li>A Featured spot in the public Baddie Reels feed</li>
      <li>Pin your best vibe to the top of your profile</li>
    </ul>
    <Link to="/vibes-trial" className="vf-primary mt-7">Claim 1 month free</Link>
    <p className="mt-4 text-xs leading-relaxed text-vibes-paper/75">A 30-day Baddie Reels Premium trial is open while launch spots last, with the real count shown on the trial page. Prefer to go all-in? <Link to="/pricing" className="font-bold text-vibes-pink underline">Go Premium ($10/mo)</Link>.</p>
    {!user && <Link to="/login?returnTo=%2Fvibes" className="vf-pill mt-5">Already a member? Sign in</Link>}
  </div>;
}