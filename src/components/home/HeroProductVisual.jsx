import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="BaddieTap NFC card and profile preview">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/ce9281218_generated_image.png" alt="Stylish man and woman tapping phones together above a glowing pink NFC sticker" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">TAP TO CONNECT · NFC STICKER</span>
  </div>;
}