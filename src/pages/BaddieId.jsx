import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Link2, Nfc, Play, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import BaddieBrand from "@/components/brand/BaddieBrand";
import "@/components/domains/baddie-id.css";

const destinations = [
  { name: "BaddieLink", label: "YOUR LINKS", text: "Your profile, your style. Bring your social links, content and business together in one place.", to: "/link-in-bio", action: "Explore BaddieLink", icon: Link2 },
  { name: "BaddieTap", label: "YOUR CONNECTIONS", text: "Take your profile into the real world with tap products and QR sharing.", to: "/tap", action: "Discover BaddieTap", icon: Nfc },
  { name: "Baddie Reels", label: "YOUR CONTENT", text: "Watch videos, discover creators and find your next inspiration.", to: "/vibes", action: "Watch Baddie Reels", icon: Play },
];

export default function BaddieId() {
  const { isAuthenticated } = useAuth();
  return <div className="bid-page">
    <header className="bid-header">
      <BaddieBrand to="/" suffix=".id" />
      <Link className="bid-account" to={isAuthenticated ? "/dashboard" : "/login"}>{isAuthenticated ? "My account" : "Log in"}<ArrowUpRight size={16} /></Link>
    </header>
    <main className="bid-main">
      <section className="bid-hero" aria-labelledby="bid-title">
        <p className="bid-eyebrow">THE BADDIELINK WORLD</p>
        <h1 id="bid-title">Your identity.<br /><em>Your whole world.</em></h1>
        <p className="bid-intro">One place to start. Build your presence with BaddieLink, connect with BaddieTap and discover Baddie Reels.</p>
        <Link className="bid-cta" to={isAuthenticated ? "/dashboard" : "/register"}>{isAuthenticated ? "Open my account" : "Create my free profile"}<ArrowRight size={18} /></Link>
      </section>
      <section className="bid-destinations" aria-label="Explore the BaddieLink ecosystem">
        {destinations.map(({ name, label, text, to, action, icon: Icon }) => <Link className="bid-card" to={to} key={name}>
          <div className="bid-card-top"><Icon size={25} /><span>{label}</span><ArrowUpRight size={20} /></div>
          <h2>{name}</h2><p>{text}</p><span className="bid-card-action">{action}<ArrowRight size={16} /></span>
        </Link>)}
      </section>
    </main>
    <footer className="bid-footer"><p>Your link. Your look. Your world.</p><nav aria-label="Support and legal"><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>
  </div>;
}