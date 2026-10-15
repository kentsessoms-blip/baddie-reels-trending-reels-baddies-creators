import React from "react";
import { Bell, Home, Play, Plus, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";

const screenArt = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/2abbcd6d0_generated_63514a59.jpg";

export default function VibesPremierePhone() {
  return <section className="vp-section vp-stage">
    <div className="vp-stage-copy"><h2>BaddieVibes</h2><p>Discover creators, catch the latest moments, and share the energy in one place.</p></div>
    <div className="vp-phone"><div className="vp-screen">
      <Image src={screenArt} alt="BaddieVibes mobile video feed" fittingType="fill" />
      <div className="vp-screen-shade" />
      <div className="vp-screen-head"><b>BaddieVibes<i>.</i></b><div><span>Newest</span> | Trending</div></div>
      <div className="vp-screen-nav">
        <span><Home />Home</span><span className="vp-active"><Play />Vibes</span><span className="vp-mini-plus"><Plus /></span><span><Bell />Activity</span><span><UserRound />Profile</span>
      </div>
    </div></div>
  </section>;
}