import React from "react";
import { Layers, QrCode } from "lucide-react";
import { Image } from "@/components/ui/image";
import HomePhonePreview from "@/components/home/HomePhonePreview";

// Generated editorial brand artwork, not a real member: decorative only, with
// no name, handle or activity attached. Served resized/WebP by the Image
// component; the CSS panel background is the static fallback.
const HERO_ART = "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/7771d0734_generated_image.png";

export default function HomeHeroStage() {
  return (
    <div className="bl-stage">
      <div className="bl-photo" aria-hidden="true">
        <Image src={HERO_ART} alt="" fittingType="fill" focalPointX={0.74} focalPointY={0.28} quality={80} loading="eager" fetchpriority="high" className="bl-photo-img" />
      </div>
      <div className="bl-stage-device">
        <HomePhonePreview />
        <span className="bl-chip bl-chip-a"><Layers aria-hidden="true" />One profile</span>
        <span className="bl-chip bl-chip-b"><QrCode aria-hidden="true" />Share by link or QR</span>
      </div>
    </div>
  );
}