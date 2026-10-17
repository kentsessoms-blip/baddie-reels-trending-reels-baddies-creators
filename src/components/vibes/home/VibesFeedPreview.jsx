import React from "react";
import { Heart, MessageCircle, Play, Share2, UserPlus, Volume2 } from "lucide-react";
import { Image } from "@/components/ui/image";

const previews = {
  all: { image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png", handle: "@maya.mode", caption: "Late-night lookbook energy" },
  lifestyle: { image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe707eccb_generated_ca8a608b.jpg", handle: "@dailyglow", caption: "Lifestyle, without the filter" },
  business: { image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/346f35dde_generated_8329c5c7.jpg", handle: "@bossmode", caption: "Building the next big thing" },
  beauty: { image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png", handle: "@maya.mode", caption: "Beauty is the whole mood" },
};

export default function VibesFeedPreview({ theme = "all" }) {
  const preview = previews[theme] || previews.all;
  return <div className="vp-demo-feed">
    <Image src={preview.image} alt={`${theme === "all" ? "BaddieVibes" : theme} creator video preview`} className="vp-demo-image" fittingType="fill" />
    <div className="vp-demo-shade" /><button type="button" aria-label="Toggle preview sound" className="vp-demo-sound"><Volume2 /></button>
    <div className="vp-demo-actions"><UserPlus /><Play /><Heart /><MessageCircle /><Share2 /></div>
    <div className="vp-demo-copy"><strong>{preview.handle}</strong><span>{preview.caption}</span></div>
  </div>;
}