import React, { useState } from "react";
import { Globe2, Lock, UsersRound } from "lucide-react";
import { reelCall } from "@/lib/reels";

const options = [
  { value: "public", label: "Public", icon: Globe2 },
  { value: "followers", label: "Followers", icon: UsersRound },
  { value: "vip", label: "VIP only", icon: Lock },
];

export default function VibeAudienceControl({ vibe }) {
  const [audience, setAudience] = useState(vibe.audience || "public");
  const [saving, setSaving] = useState(false);
  const changeAudience = async (next) => {
    if (saving || next === audience) return;
    setSaving(true);
    const result = await reelCall("setVibeAudience", { vibe_id: vibe.id, audience: next });
    if (!result?.error) setAudience(next);
    setSaving(false);
  };
  return <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Who can watch this vibe">
    {options.map(({ value, label, icon: Icon }) => <button key={value} type="button" disabled={saving} onClick={() => changeAudience(value)} className={audience === value ? "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-fuchsia-400/60 bg-fuchsia-500/20 px-3 text-[11px] font-bold text-fuchsia-100 disabled:opacity-60" : "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-3 text-[11px] font-bold text-white/80 disabled:opacity-60"}>
      <Icon className="h-3.5 w-3.5" />{label}
    </button>)}
  </div>;
}