import React, { useState } from "react";
import ReelThumbCard from "@/components/reels/ReelThumbCard";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import { reelCall, reelDeviceType, reelViewerSession } from "@/lib/reels";

// The member's own Reels strip on their Baddie Profile.
//
// These are the creator's own links on their own page, so they are not queued
// for review — only reels submitted to the public /reels feed go through the
// moderation queue. Taps land in ShortViewEvent with surface "profile".

export default function ProfileReelsStrip({ profile, links, dark = true, theme }) {
  const [active, setActive] = useState(null);

  const reels = (links || [])
    .filter((link) => link.category === "reel" && link.enabled !== false && link.reel_status !== "rejected")
    .sort((a, b) => Number(!!b.reel_pinned) - Number(!!a.reel_pinned) || (a.order ?? 0) - (b.order ?? 0));

  if (!reels.length) return null;

  const openReel = (reel) => {
    setActive(reel);
    reelCall("recordReelTap", {
      reel_id: reel.id,
      surface: "profile",
      viewer_session: reelViewerSession(),
      device_type: reelDeviceType(),
    }).catch(() => {});
  };

  const label = `mb-3 text-[11px] uppercase tracking-[0.18em] font-semibold ${dark ? "text-white/40" : "text-neutral-400"}`;

  return (
    <section className="mt-8" aria-label="Baddie Reels">
      <p className={label}>Baddie Reels</p>
      <div
        className="flex gap-2.5 overflow-x-auto pb-1"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {reels.map((reel) => (
          <ReelThumbCard key={reel.id} reel={reel} theme={theme || profile?.theme_color} onOpen={openReel} />
        ))}
      </div>
      <ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} />
    </section>
  );
}