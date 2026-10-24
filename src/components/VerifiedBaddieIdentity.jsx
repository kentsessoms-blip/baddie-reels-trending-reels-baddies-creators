import React from "react";
import { Gem } from "lucide-react";

export default function VerifiedBaddieIdentity({ profile, compact = false }) {
  return <div className="flex flex-col items-center text-center text-white">
    <div className={`${compact ? "h-20 w-20 text-4xl" : "h-24 w-24 text-5xl"} grid place-items-center rounded-full bg-gradient-to-br from-rose-100 via-pink-200 to-rose-400 font-semibold text-[#2c1825] shadow-lg shadow-black/25`} aria-label={profile.display_name || profile.username}>
      {(profile.display_name || profile.username || "B").charAt(0).toUpperCase()}
    </div>
    <div className="mt-4 flex max-w-full flex-col items-center text-center">
      <h1 className={`${compact ? "text-lg" : "vb-identity-name"} flex max-w-full flex-wrap items-center justify-center gap-2 break-words tracking-tight`} style={compact ? undefined : { fontWeight: 800 }}>
        <span>{profile.display_name || profile.username || "Your name"}</span>
        {profile.verified && <span className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-200 to-rose-400 text-[#331421]" title="Verified Baddie"><Gem className="h-3.5 w-3.5" aria-label="Verified" /></span>}
      </h1>
      <p className={`mt-1 max-w-full break-words text-white/75 ${compact ? "text-sm" : "vb-identity-handle"}`}>@{profile.username || "yourname"}</p>
      {profile.verified && <p className="mt-2 text-[10px] font-bold tracking-[0.2em] text-rose-200">VERIFIED BADDIE</p>}
    </div>
    {profile.bio && <p className={`mt-4 max-w-full whitespace-pre-line text-sm leading-relaxed text-white/85 line-clamp-2`}>{profile.bio}</p>}
  </div>;
}