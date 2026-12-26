import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

const FEATURES = [
  { glyph: "↗", title: "BaddieLink", text: "Your personal creator website: social links, services, shop and bookings.", action: "Create your profile", account: true },
  { glyph: "▶", title: "BaddieReels", text: "Watch short videos, find creators and share your own reels with the community.", to: "/reels", action: "Watch Reels" },
  { glyph: "⌁", title: "BaddieTap", text: "Connect your physical NFC card or keychain to the profile you already use.", to: "/tap", action: "Explore Tap products" },
  { glyph: "◎", title: "Creator Studio", text: "Manage content, page design, analytics, messages and earnings from one account.", action: "Open Creator Studio", account: true },
  { glyph: "◈", title: "HBCU Baddies", text: "Discover the community for HBCU creators.", to: "/hbcu-baddies", action: "Explore community" },
  { glyph: "✦", title: "BaddieTrucker", text: "Discover and connect with women in trucking.", to: "/baddietrucker", action: "Explore community" },
];
export default function PremiumFeatures() {
  const { user } = useAuth();
  return <section className="pr-section" id="pr-features"><div className="pr-wrap">
    <div className="pr-kicker">One connected creator network</div><h2>One account. <em>Every opportunity.</em></h2>
    <p className="pr-section-desc">Build your page, discover creators, grow your audience and make connections in person.</p>
    <div className="pr-features">{FEATURES.map(feature => <article className="pr-feature" key={feature.title}>
      <div className="pr-glyph" aria-hidden="true">{feature.glyph}</div><h3>{feature.title}</h3><p>{feature.text}</p>
      <Link className="inline-flex mt-4 min-h-11 items-center font-semibold text-fuchsia-300 hover:underline" to={feature.account ? (user ? "/dashboard" : "/register") : feature.to}>{user && feature.title === "BaddieLink" ? "Manage your profile" : feature.action} ↗</Link>
    </article>)}</div>
  </div></section>;
}
