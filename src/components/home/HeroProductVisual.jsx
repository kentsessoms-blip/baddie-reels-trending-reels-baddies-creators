import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="People connecting with BaddieLink">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/1449768b7_generated_image.png" focalPointX={0.5} focalPointY={0.3} alt="Glamorous woman and man tapping phones together to connect" fittingType="fill" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">SHARE YOUR PAGE · MAKE THE CONNECTION</span>
  </div>;
}