import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import ReelThumbCard from "@/components/reels/ReelThumbCard";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import { reelCall, reelDeviceType, reelIsPlayable, reelViewerSession } from "@/lib/reels";

// The Baddie Reels strip on a Baddie Profile.
//
// Baddie Reels is a Premium feature (owner decision):
//  - Premium creator  → their vibes strip, embedded on tap only.
//  - Free creator     → the owner sees the locked upsell in this slot; a visitor
//                       sees nothing at all, so no other member's page carries
//                       an upgrade prompt.
//
// These are the creator's own links on their own page, so they are not queued
// for review — only vibes sent to the public /vibes feed go through moderation.
// Taps land in ShortViewEvent with surface "profile".

export default function ProfileReelsStrip({ profile, links, dark = true, isOwner = false, theme }) {
  const [active, setActive] = useState(null);

  // is_pro is set by the server from the live entitlement, so a cancelled
  // subscription can never leave a stale Premium flag here. vibes_access covers
  // the First-1000 Vibes trial (Vibes-only) in addition to paid Premium.
  const premium = (profile?.is_pro === true && profile?.entitlement_source !== "free") || profile?.vibes_access === true;

  const reels = (links || [])
    // An upload qualifies on its own real source, the same rule the feed and the
    // server use. Testing only for a ready Mux stage hid every direct-file upload
    // — a playable video the creator had already published here — from the page.
    .filter((link) => link.category === "reel" && link.enabled !== false && link.reel_status !== "rejected" && (link.reel_source !== "upload" || reelIsPlayable(link)))
    .sort((a, b) => Number(!!b.reel_pinned) - Number(!!a.reel_pinned) || (a.order ?? 0) - (b.order ?? 0));

  const label = `mb-3 text-[11px] uppercase tracking-[0.18em] font-semibold ${dark ? "text-white/40" : "text-neutral-400"}`;
  const panel = `rounded-2xl border px-4 py-4 ${dark ? "border-white/10 bg-white/[0.05]" : "border-black/[0.06] bg-white shadow-sm"}`;
  const body = dark ? "text-white/60" : "text-neutral-600";

  if (!premium) {
    if (!isOwner) return null;
    return (
      <section className="mt-8" aria-label="Baddie Reels">
        <p className={label}>Baddie Reels</p>
        <div className={panel}>
          <p className={`flex items-center gap-1.5 text-xs font-bold ${dark ? "text-white/85" : "text-neutral-800"}`}>
            <Lock className="h-3.5 w-3.5" style={theme ? { color: theme } : undefined} /> Baddie Reels is a Premium feature
          </p>
          <p className={`mt-1 text-[11px] leading-relaxed ${body}`}>
            Add your TikTok, Instagram and YouTube video links to this profile, and send your best one to the
            Baddie Reels feed.
          </p>
          <Link
            to="/vibes-trial"
            className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-full bg-fuchsia-500 px-5 text-xs font-bold text-white"
          >
            Claim 1 month free
          </Link>
        </div>
      </section>
    );
  }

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

  // hp-media-grid turns this into the approved two-column media grid on phones
  // (see hyperpop-profile.css); desktop keeps the horizontal strip below as is.
  return (
    <section className="hp-media-grid mt-8" aria-label="Baddie Reels">
      <p className={label}>Baddie Reels</p>
      <div className="flex gap-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        {reels.map((reel) => (
          <ReelThumbCard key={reel.id} reel={reel} theme={theme || profile?.theme_color} onOpen={openReel} />
        ))}
      </div>
      <ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} />
    </section>
  );
}