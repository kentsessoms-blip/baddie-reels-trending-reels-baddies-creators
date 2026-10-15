import React from "react";
import { Bell, Home, Play, Plus, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";

const screenArt = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b86e2b83f_generated_image.png";

export default function VibesPremierePhone({ items }) {
  const example = (items || []).find((v) => v.source === "upload" && v.url);
  return <section className="vp-section vp-stage">
    <div className="vp-phone"><div className="vp-screen">
      {example ? <video src={example.url} className="vp-screen-video" muted loop autoPlay playsInline preload="metadata" /> : <Image src={screenArt} alt="BaddieVibes mobile video feed" fittingType="fill" />}
      <div className="vp-screen-shade" />
      <div className="vp-screen-head"><div><span>Newest</span> | Trending</div></div>
      <div className="vp-screen-nav">
        <span><Home />Home</span><span className="vp-active"><Play />Vibes</span><span className="vp-mini-plus"><Plus /></span><span><Bell />Activity</span><span><UserRound />Profile</span>
      </div>
    </div></div>
  </section>;
}