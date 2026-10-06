import React from "react";
import { Layers, QrCode } from "lucide-react";
import { Image } from "@/components/ui/image";
import HomePhonePreview from "@/components/home/HomePhonePreview";
import { JASMINE_ART } from "@/components/home/jasmineArt";

// Jasmine is BaddieLink's AI assistant persona, not a member: no followers,
// badges or activity attached. Each breakpoint crops for her face, crown and
// satin outfit (bl-hero.css); the phone sits in the image's empty dark half.
export default function HomeHeroStage() {
  return (
    <div className="bl-stage">
      <div className="bl-photo">
        <Image src={JASMINE_ART} alt="Jasmine, BaddieLink's AI assistant, in pink and black satin under a pink neon crown" fittingType="fill" focalPointX={0.72} focalPointY={0.2} quality={85} loading="eager" fetchpriority="high" className="bl-photo-img" />
      </div>
      <div className="bl-stage-device">
        <HomePhonePreview />
        <div className="bl-chips">
          <span className="bl-chip bl-chip-a"><Layers aria-hidden="true" />One profile</span>
          <span className="bl-chip bl-chip-b"><QrCode aria-hidden="true" />Share by link or QR</span>
        </div>
      </div>
    </div>
  );
}