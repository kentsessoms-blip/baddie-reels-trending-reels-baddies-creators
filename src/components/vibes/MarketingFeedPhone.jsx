import React from "react";
import { Heart, Home, MessageCircle, Play, Plus, Search, Share2, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function MarketingFeedPhone({ vibe, index }) {
  return <div className={`bv-phone-frame bv-phone-${index}`}>
    <div className="bv-phone-top"><span>9:41</span><div className="bv-phone-island" /><span>◔ ◒</span></div>
    <div className="bv-phone-tabs"><span>Following</span><b>For You</b><Search /></div>
    <div className="bv-phone-content">
      <Image src={vibe.img} alt="" className="bv-phone-card-img" fittingType="fill" />
      <div className="bv-phone-card-scrim" />
      <div className="bv-phone-card-caption"><p className="bv-phone-card-handle">@baddievibes <span>✓</span></p><p className="bv-phone-card-text">{vibe.caption}</p><p className="bv-phone-sound">♫ original vibe · Baddie Reels</p></div>
      <div className="bv-phone-card-rail"><div className="bv-phone-rail-avatar" /><button aria-label="Like"><Heart /></button><small>{vibe.likes}</small><button aria-label="Comment"><MessageCircle /></button><small>{vibe.comments}</small><button aria-label="Share"><Share2 /></button></div>
      <div className="bv-phone-play"><Play className="fill-current" /></div>
    </div>
    <div className="bv-phone-nav"><Home /><Search /><Plus className="bv-phone-add" /><MessageCircle /><UserRound /></div>
  </div>;
}