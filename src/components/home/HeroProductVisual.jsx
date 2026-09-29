import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="People connecting with BaddieLink">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/a271724b5_baddilinkme.png" alt="BaddieLink.me campaign artwork with creator, digital profile, pink QR card, brand message and feature icons" fittingType="fit" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">SHARE YOUR PAGE · MAKE THE CONNECTION</span>
  </div>;
}