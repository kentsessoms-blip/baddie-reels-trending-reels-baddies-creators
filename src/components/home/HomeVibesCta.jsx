import React from "react";
import { Link } from "react-router-dom";
import { VIBES_CREATE_PATH } from "@/lib/vibesCreateIntent";

// A signed-in member goes straight to the BaddieVibes composer — never to
// profile management (/dashboard), which is not a creation surface. Logged-out
// visitors still start at the free-month offer, which leads into creation.
export default function HomeVibesCta({ signedIn, spotsLeft, counterError }) {
  const count = spotsLeft != null ? `${spotsLeft.toLocaleString()} launch trial spots left` : counterError ? "Live count temporarily unavailable" : "Loading available spots…";
  return (
    <div className="mt-8 flex flex-col items-stretch justify-between gap-4 border-t border-vibes-paper/10 pt-6 sm:flex-row sm:items-center">
      <Link to={signedIn ? VIBES_CREATE_PATH : "/vibes-trial"} className="inline-flex min-h-12 items-center justify-center rounded-full bg-vibes-pink px-6 text-sm font-black text-vibes-surface transition hover:brightness-110">Post your vibe</Link>
      <Link to="/vibes-trial" className="text-center sm:text-right">
        <strong className="block text-sm text-vibes-paper">30 days of BaddieVibes Premium free</strong>
        <span className="text-xs font-bold uppercase tracking-[.16em] text-vibes-pink">{count}</span>
      </Link>
    </div>
  );
}