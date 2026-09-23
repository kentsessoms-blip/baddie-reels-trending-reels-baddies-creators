import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="BaddieTap NFC card and profile preview">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/0e8007a0f_generated_image.png" alt="Black BaddieTap NFC card alongside a creator profile on a phone" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">NFC CARD · DIGITAL PROFILE</span>
  </div>;
}