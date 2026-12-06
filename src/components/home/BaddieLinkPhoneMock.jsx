import React from "react";
import { CalendarDays, Gift, Instagram, Music2, Nfc, Play, ShoppingBag, Sparkles } from "lucide-react";

// A product mockup of a BaddieLink profile, not a real member: no follower
// counts, views, testimonials or activity are invented. It exists to show the
// shape of the page (avatar, links, connected products) beside the headline.
const ROWS = [[Instagram, "Instagram"], [Music2, "TikTok"]];
const TILES = [[Play, "Reels"], [Gift, "Tips"], [CalendarDays, "Bookings"], [Nfc, "BaddieTap"]];

export default function BaddieLinkPhoneMock() {
  return (
    <figure className="blh-phone">
      <div className="blh-phone-frame">
        <div className="blh-phone-screen">
          <span className="blh-phone-island" aria-hidden="true" />
          <p className="blh-phone-url">baddielink.me/yourname</p>
          <span className="blh-phone-avatar" aria-hidden="true">b</span>
          <p className="blh-phone-name">Your Name</p>
          <p className="blh-phone-handle">@yourhandle</p>
          <span className="blh-phone-pill"><Sparkles size={11} aria-hidden="true" />BaddieLink profile</span>
          <p className="blh-phone-bio">One link for everything I do.</p>
          <span className="blh-phone-primary"><ShoppingBag size={14} aria-hidden="true" />Shop my favorites</span>
          <div className="blh-phone-row">
            {ROWS.map(([Icon, label]) => <span key={label}><Icon size={12} aria-hidden="true" />{label}</span>)}
          </div>
          <div className="blh-phone-tiles">
            {TILES.map(([Icon, label]) => <span key={label}><Icon size={12} aria-hidden="true" />{label}</span>)}
          </div>
          <p className="blh-phone-foot">Preview · your links, your order</p>
        </div>
      </div>
      <figcaption className="blh-phone-caption">A BaddieLink profile, end to end</figcaption>
    </figure>
  );
}