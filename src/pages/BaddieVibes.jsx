import React, { useState } from "react";
import usePublicVibes from "@/hooks/usePublicVibes";
import VibesLandingNav from "@/components/vibes/VibesLandingNav";
import VibesLandingHero from "@/components/vibes/VibesLandingHero";
import VibesFeatureGrid from "@/components/vibes/VibesFeatureGrid";
import VibesOffer from "@/components/vibes/VibesOffer";
import VibesFooterLine from "@/components/vibes/VibesFooterLine";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import { reelCall, reelDeviceType, reelIsNative, reelViewerSession } from "@/lib/reels";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";

export default function BaddieVibes() {
  const { items, spotsLeft, counterLoading, counterError } = usePublicVibes(1);
  const [active, setActive] = useState(null);
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  const open = (vibe) => {
    reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
    if (reelIsNative(vibe)) setActive(vibe);
    else if (vibe.url) window.open(vibe.url, "_blank", "noopener,noreferrer");
  };
  return (
    <div className="min-h-screen bg-vibes-surface">
      <VibesLandingNav />
      <main><VibesLandingHero vibe={items[0]} onOpen={open} /><VibesFeatureGrid /><VibesOffer spotsLeft={spotsLeft} loading={counterLoading} counterError={counterError} /></main>
      <VibesFooterLine />
      <ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} />
    </div>
  );
}