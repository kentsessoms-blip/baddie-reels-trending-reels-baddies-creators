import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="BaddieTap NFC card and profile preview">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/3bacf0174_generated_8f3501b3.png" alt="Glamorous creator using her phone beside a glowing pink NFC sticker in a nightlife setting" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">TAP TO CONNECT · NFC STICKER</span>
  </div>;
}