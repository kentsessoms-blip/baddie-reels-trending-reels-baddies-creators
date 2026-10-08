import React from "react";
import { Image } from "@/components/ui/image";

export default function HeroProductVisual() {
  return <div className="bt-hero-visual" aria-label="People connecting with BaddieLink">
    <Image src="https://media.base44.com/images/public/whatsapp/6a55b9e7ca2863b45c4f7bdf/your_agent/6a55b9e7ca2863b45c4f7be0/1812bd50f_whatsapp_image_1091160999984402.jpg" alt="BaddieLink collage of models, influencers, creators, entrepreneurs, artists, stylists, campus baddies, nightlife, everyday baddies, fitness, travel and lifestyle around the BaddieLink wordmark" originWidth={1024} originHeight={682} fittingType="fit" className="bt-hero-product-photo" />
    <span className="bt-hero-visual-label">SHARE YOUR PAGE · MAKE THE CONNECTION</span>
  </div>;
}