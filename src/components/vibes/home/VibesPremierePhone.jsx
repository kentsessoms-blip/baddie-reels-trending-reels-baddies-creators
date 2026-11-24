import React from "react";
import { Bell, Flag, Home, Play, Plus, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";

const screenArt = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b86e2b83f_generated_image.png";

export default function VibesPremierePhone({ items, onAction }) {
  const example = (items || []).find((v) => v.source === "upload" && v.url);
  return <section className="vp-section vp-stage">
    <div className="vp-phone"><div className="vp-screen">
      {example ? <video src={example.url} className="vp-screen-video" muted loop autoPlay playsInline preload="metadata" /> : <Image src={screenArt} alt="Baddie Reels mobile video feed" fittingType="fill" />}
      <div className="vp-screen-shade" />
      {example && <button type="button" onClick={() => onAction('report', example)} className="absolute right-3 top-16 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-vibes-black/80 px-3 text-xs text-vibes-paper"><Flag className="h-4 w-4" />Report</button>}
      <div className="vp-screen-head"><div><span>Newest</span> | Trending</div></div>
      <div className="vp-screen-nav">
        <span><Home />Home</span><span className="vp-active"><Play />Vibes</span><span className="vp-mini-plus"><Plus /></span><span><Bell />Activity</span><span><UserRound />Profile</span>
      </div>
    </div></div>
  </section>;
}