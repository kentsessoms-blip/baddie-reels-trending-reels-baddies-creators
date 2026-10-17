import React from "react";
import { Heart, MessageCircle, Play, Share2, UserPlus, Volume2 } from "lucide-react";
import { Image } from "@/components/ui/image";

const previewImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png";

export default function VibesFeedPreview() {
  return <div className="vp-demo-feed">
    <Image src={previewImage} alt="BaddieVibes creator video preview" className="vp-demo-image" fittingType="fill" />
    <div className="vp-demo-shade" /><button type="button" aria-label="Toggle preview sound" className="vp-demo-sound"><Volume2 /></button>
    <div className="vp-demo-actions"><UserPlus /><Play /><Heart /><MessageCircle /><Share2 /></div>
    <div className="vp-demo-copy"><strong>@maya.mode</strong><span>Late-night lookbook energy</span></div>
  </div>;
}