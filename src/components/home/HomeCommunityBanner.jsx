import React from "react";
import { Image } from "@/components/ui/image";

const BANNER_ART = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/17bb4d7c3_03fcc808c_file_00000000ae7c820c84beecf364b0da38.webp";

export default function HomeCommunityBanner() {
  return (
    <section className="px-4 py-4 sm:px-8 lg:py-8" aria-label="Who BaddieLink is for">
      <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[24px] border border-bl-ivory/10 sm:rounded-[36px]">
        <Image
          src={BANNER_ART}
          alt="BaddieLink: models, influencers, creators, entrepreneurs, artists, stylists, campus baddies, nightlife, everyday baddies, fitness, travel and lifestyle. More than just a pretty face."
          originWidth={1024}
          originHeight={682}
          fittingType="fit"
          className="block h-auto w-full"
        />
      </div>
    </section>
  );
}