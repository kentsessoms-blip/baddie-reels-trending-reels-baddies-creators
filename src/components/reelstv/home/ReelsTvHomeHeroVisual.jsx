import React from "react";
import { Image } from "@/components/ui/image";
import ReelsTvFeaturedReel from "./ReelsTvFeaturedReel";

const HERO_ART =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";

// The hero's visual column: the real featured reel when the feed has one, and
// the site's own artwork when it does not. Nothing here pretends to be a
// creator who does not exist.
export default function ReelsTvHomeHeroVisual({ reel, onOpen }) {
  if (reel) {
    return (
      <div className="rtvh-hero-visual">
        <ReelsTvFeaturedReel reel={reel} onOpen={onOpen} />
      </div>
    );
  }

  return (
    <div className="rtvh-hero-visual">
      <div className="rtvh-hero-art">
        <Image src={HERO_ART} alt="BaddieReels artwork" fittingType="fill" className="rtvh-hero-art-img" />
        <span className="rtvh-hero-art-shade" aria-hidden="true" />
        <p className="rtvh-hero-art-label">BaddieReels.tv</p>
      </div>
    </div>
  );
}