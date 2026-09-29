import React from "react";
import { Gem } from "lucide-react";

export default function VerifiedBaddieIdentity({ profile, compact = false }) {
  return <div className="flex flex-col items-center text-center text-white">
    <div className={`${compact ? "h-20 w-20 text-4xl" : "h-24 w-24 text-5xl"} grid place-items-center rounded-full bg-gradient-to-br from-rose-100 via-pink-200 to-rose-400 font-semibold text-[#2c1825] shadow-lg shadow-black/25`} aria-label={profile.display_name || profile.username}>
      {(profile.display_name || profile.username || "B").charAt(0).toUpperCase()}
    </div>
    <h1 className={`${compact ? "mt-4 text-lg" : "mt-5 text-2xl"} flex max-w-full items-center justify-center gap-2 break-all font-semibold tracking-tight`}>
      @{profile.username || "yourname"}
      {profile.verified && <span className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-200 to-rose-400 text-[#331421]" title="Verified Baddie"><Gem className="h-3.5 w-3.5" aria-label="Verified" /></span>}
    </h1>
    {profile.verified && <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-rose-200">VERIFIED BADDIE</p>}
    {profile.bio && <p className={`mt-4 max-w-full whitespace-pre-line text-sm leading-relaxed text-white/85 line-clamp-2`}>{profile.bio}</p>}
  </div>;
}