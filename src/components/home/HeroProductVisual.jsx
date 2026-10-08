import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="People connecting with BaddieLink">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/17bb4d7c3_03fcc808c_file_00000000ae7c820c84beecf364b0da38.webp" alt="BaddieLink collage of models, influencers, creators, entrepreneurs, artists, stylists, campus baddies, nightlife, everyday baddies, fitness, travel and lifestyle around the BaddieLink wordmark" originWidth={1024} originHeight={682} fittingType="fit" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">SHARE YOUR PAGE · MAKE THE CONNECTION</span>
  </div>;
}