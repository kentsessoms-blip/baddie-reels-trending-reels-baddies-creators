import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Nfc, Link2, QrCode, Play } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import BaddieBrand from "@/components/brand/BaddieBrand";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import BaddieIdShowcase from "@/components/domains/BaddieIdShowcase";
import { isBaddieIdHost } from "@/lib/baddielinkHost";
import "@/components/domains/baddie-id.css";

const features = [
  { name: "Your digital identity", text: "One public creator profile for your socials, links and personal brand.", to: "/baddielink", action: "Explore BaddieLink", icon: Link2 },
  { name: "Tap. Scan. Connect.", text: "Personalize an optional NFC card with a printed QR code that leads to your profile.", to: "/tap", action: "Explore BaddieTap", icon: Nfc },
  { name: "Show your vibe", text: "Discover creators, watch reels and share your own content.", to: "/reels", action: "Watch BaddieReels", icon: Play },
];

export default function BaddieId() {
  const { isAuthenticated } = useAuth();
  const profileTo = isAuthenticated ? "/dashboard" : "/register";
  const orderTo = "/order?template=signature-baddie";
  return <div className="bid-page">
    <header className="bid-header">
      <BaddieBrand to={isBaddieIdHost() ? "/" : "/baddie-id"} suffix=".id" size="lg" onClick={undefined} />
      <nav className="bid-nav" aria-label="Baddie ID navigation"><Link to="/baddielink">BaddieLink</Link><Link to="/reels">Reels</Link><Link to="/tap">NFC cards</Link><Link to="/pricing">Membership</Link></nav>
      <div className="bid-header-actions"><Link className="bid-account" to={isAuthenticated ? "/dashboard" : "/login"}>{isAuthenticated ? "My account" : "Log in"}</Link><BaddieMenuTrigger className="bid-menu" /></div>
    </header>
    <main className="bid-main">
      <section className="bid-hero" aria-labelledby="bid-title">
        <div className="bid-hero-copy">
          <p className="bid-kicker">Your identity. Your brand. Your vibe.</p>
          <h1 id="bid-title">Get that<br />Baddie <em>ID.</em></h1>
          <p className="bid-intro">Own your online presence. Create your free digital profile, then take it everywhere with a personalized tap-and-scan card.</p>
          <div className="bid-actions">
            <Link className="bid-cta" to={profileTo}>{isAuthenticated ? "Manage my Baddie ID" : "Get my Baddie ID"}<ArrowRight size={19} /></Link>
            <Link className="bid-secondary" to={orderTo}>Design my NFC card<ArrowUpRight size={17} /></Link>
          </div>
          <p className="bid-note">Digital profile is free. Physical card purchase is optional. <Link to="/pricing" className="underline">Compare memberships</Link></p>
          <Link className="bid-activate" to="/register-card"><QrCode size={16} /> Already have a card? Activate it</Link>
        </div>
        <BaddieIdShowcase />
      </section>
      <section className="bid-destinations" aria-label="Explore the Baddie ecosystem">
        {features.map(({ name, text, to, action, icon: Icon }) => <Link className="bid-card" to={to} key={name}><Icon size={25} aria-hidden="true" /><h2>{name}</h2><p>{text}</p><span>{action}<ArrowUpRight size={16} /></span></Link>)}
      </section>
      <section className="bid-signoff"><div><h2>Make it unmistakably you.</h2><p>Choose your artwork, add your details and approve the card before checkout.</p></div><Link className="bid-cta" to={orderTo}>Design my card <ArrowRight size={19} /></Link></section>
    </main>
    <footer className="bid-footer"><BaddieBrand to={isBaddieIdHost() ? "/" : "/baddie-id"} suffix=".id" size="sm" onClick={undefined} /><nav aria-label="Support and legal"><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>
  </div>;
}
