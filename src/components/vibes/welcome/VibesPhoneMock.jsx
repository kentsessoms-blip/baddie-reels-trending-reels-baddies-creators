import React from "react";
import { Image } from "@/components/ui/image";
import { Bell, Home, Play, Plus, UserRound } from "lucide-react";

export default function VibesPhoneMock({ image, label = "Interface preview" }) {
  return (
    <div className="vw-phone-mock">
      <span className="vw-phone-label">{label}</span>
      <div className="vw-phone">
        <div className="vw-phone-screen">
          <Image src={image} alt="Baddie Reels interface preview" fittingType="fill" className="vw-phone-art" />
          <div className="vw-phone-shade" />
          <div className="vw-phone-head"><b>Baddie<span>Vibes</span></b></div>
          <div className="vw-phone-nav" aria-hidden="true">
            <span><Home />Home</span><span className="vw-phone-active"><Play />Vibes</span><span className="vw-phone-plus"><Plus /></span><span><Bell />Activity</span><span><UserRound />Profile</span>
          </div>
        </div>
      </div>
    </div>
  );
}