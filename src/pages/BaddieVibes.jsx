import React, { useState } from "react";
import usePublicVibes from "@/hooks/usePublicVibes";
import VibesHomeNav from "@/components/vibes/VibesHomeNav";
import VibesHomeHero from "@/components/vibes/VibesHomeHero";
import VibesExploreGrid from "@/components/vibes/VibesExploreGrid";
import VibesCreatorPromo from "@/components/vibes/VibesCreatorPromo";
import VibesOffer from "@/components/vibes/VibesOffer";
import VibesNetworkFooter from "@/components/vibes/VibesNetworkFooter";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import { reelCall, reelDeviceType, reelIsNative, reelViewerSession } from "@/lib/reels";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";

export default function BaddieVibes() {
  const { items, spotsLeft, counterLoading, counterError } = usePublicVibes(6);
  const [active, setActive] = useState(null);
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  const open = (vibe) => {
    if (vibe.id) reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
    if (reelIsNative(vibe)) setActive(vibe);
    else if (vibe.url) window.open(vibe.url, "_blank", "noopener,noreferrer");
    else setActive(vibe);
  };
  return <div className="min-h-screen bg-vibes-surface"><VibesHomeNav /><main><VibesHomeHero /><VibesExploreGrid vibes={items} onOpen={open} /><VibesCreatorPromo /><VibesOffer spotsLeft={spotsLeft} loading={counterLoading} counterError={counterError} /></main><VibesNetworkFooter /><ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} /></div>;
}