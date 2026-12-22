import React from "react";

const FEATURES = [
  { glyph: "↗", title: "Link it.", text: "Bring your socials, shop, content, bookings and more together in one beautiful profile." },
  { glyph: "▶", title: "Reel it.", text: "Show your personality through short videos instead of just a list of links." },
  { glyph: "◈", title: "Brand it.", text: "Make your profile unmistakably yours with your colors, style and creativity." },
  { glyph: "◎", title: "Grow it.", text: "Reach new audiences through a creator discovery experience built for connection." },
  { glyph: "＄", title: "Monetize it.", text: "Showcase the products, services and collaborations that move your business forward." },
  { glyph: "⌁", title: "Tap it.", text: "Link your physical Baddie NFC card to your online creator profile." },
];

export default function PremiumFeatures() {
  return (
    <section className="pr-section" id="pr-features">
      <div className="pr-wrap">
        <div className="pr-kicker">Own your online presence</div>
        <h2>One link. <em>Unlimited possibilities.</em></h2>
        <p className="pr-section-desc">Your personal corner of the internet, built around you.</p>
        <div className="pr-features">
          {FEATURES.map((feature) => (
            <article className="pr-feature" key={feature.title}>
              <div className="pr-glyph" aria-hidden="true">{feature.glyph}</div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}