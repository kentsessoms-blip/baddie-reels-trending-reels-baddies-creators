import React from "react";
import { Users } from "lucide-react";

// The Following feed's honest empty state: it never fills the gap with vibes
// from creators the member does not follow.
export default function VibesFollowingEmpty({ signedIn, onBrowse }) {
  return <div className="vf-state" role="status">
    <Users className="h-7 w-7 opacity-50" aria-hidden="true" />
    <p className="mt-3 max-w-xs font-vibes-display text-2xl leading-tight">
      {signedIn ? "You're not following anyone yet." : "Sign in to see who you follow."}
    </p>
    <p className="mt-2 max-w-[18rem] text-[12px] leading-relaxed text-vibes-paper/55">
      This feed only lists creators you follow. Follow one from any vibe and their videos show up here.
    </p>
    <button type="button" onClick={onBrowse} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-vibes-pink px-5 text-[13px] font-bold text-vibes-black">
      Browse For You
    </button>
  </div>;
}