import React from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";

const heroArt = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/2de5f4aaa_WhatsAppImage2026-10-15at124321PM.jpeg";

export default function VibesPremiereHero({ onWatch, user }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  return <section className="vp-hero">
    <Image src={heroArt} alt="BaddieVibes short video community" className="vp-hero-art" fittingType="fill" />
    <div className="vp-hero-scrim" />
    <header className="vp-nav">
      <Link to="/reels" className="vp-brand">BaddieVibes<i>.</i></Link>
      <nav className="vp-navlinks" aria-label="BaddieVibes navigation">
        <Link to="/">Home</Link><a href="#live-vibes">Vibes</a><Link to={account("/dashboard?tab=followers")}>Activity</Link><Link to={account("/dashboard?tab=profile")}>Profile</Link>
      </nav>
    </header>
    <div className="vp-hero-copy">
      <p className="vp-kicker">BaddieVibes</p>
      <h1>Short videos.<br />Real vibes.</h1>
      <p>Watch the moments, meet the creators, and find your next vibe.</p>
      <button type="button" className="vp-cta" onClick={onWatch}><Play />Watch Vibes</button>
    </div>
  </section>;
}