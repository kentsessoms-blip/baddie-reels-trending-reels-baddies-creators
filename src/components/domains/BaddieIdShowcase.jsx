import React from "react";
import { Crown, Nfc, QrCode, Link2, Play, Instagram, ArrowUpRight } from "lucide-react";

export default function BaddieIdShowcase() {
  return (
    <figure className="bid-showcase" aria-label="Illustrative Baddie ID card and digital profile">
      <img src="/images/baddie-id-vip.webp" alt="" className="bid-portrait" loading="eager" />
      <div className="bid-showcase-shade" />
      <div className="bid-phone" aria-hidden="true">
        <div className="bid-phone-camera" />
        <div className="bid-phone-brand">Baddie<span>.id</span></div>
        <img src="/images/baddie-id-vip.webp" alt="" className="bid-phone-avatar" />
        <strong>@yourname</strong>
        <small>Creator profile</small>
        <div className="bid-phone-social"><Instagram size={14} /><Link2 size={14} /><Play size={14} /></div>
        <div className="bid-phone-link">Watch my reels <Play size={11} /></div>
        <div className="bid-phone-link">My socials <ArrowUpRight size={11} /></div>
        <div className="bid-phone-link">My website <ArrowUpRight size={11} /></div>
      </div>
      <div className="bid-id-card" aria-hidden="true">
        <div className="bid-id-top"><span><Crown size={18} /> Baddie<em>.id</em></span><Nfc size={23} /></div>
        <div className="bid-id-info">
          <img src="/images/baddie-id-vip.webp" alt="" className="bid-id-avatar" />
          <div><small>CREATOR CARD</small><strong>Your name</strong><span>@yourname</span></div>
        </div>
        <div className="bid-id-bottom"><span>VIP STYLE</span><span><QrCode size={15} /> Tap or scan</span></div>
      </div>
      <figcaption>Concept artwork · personalize and review the actual card in Card Studio.</figcaption>
    </figure>
  );
}
