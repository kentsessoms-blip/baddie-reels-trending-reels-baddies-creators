import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="BaddieTap NFC card and profile preview">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/faf8416b7_generated_image.png" alt="Phone with a pink NFC sticker alongside a BaddieTap NFC card" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">NFC STICKER · DIGITAL PROFILE</span>
  </div>;
}