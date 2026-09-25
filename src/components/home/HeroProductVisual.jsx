import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="BaddieTap NFC card and profile preview">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/4fd5f7a02_generated_image.png" alt="Two phones tapping together at a pink NFC sticker" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">TAP TO CONNECT · NFC STICKER</span>
  </div>;
}