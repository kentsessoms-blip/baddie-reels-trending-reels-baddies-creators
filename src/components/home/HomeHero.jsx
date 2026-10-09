import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import HomeUsernameBar from "@/components/home/HomeUsernameBar";
import HomePlanNote from "@/components/home/HomePlanNote";
import HomeHeroStage from "@/components/home/HomeHeroStage";
import "@/components/home/bl-hero.css";

// Approved headline. The supporting headline positions BaddieLink as a digital
// identity, not just a link list. Primary CTA drives signup; secondary drives
// Premium exploration. The username bar stays as the interactive quick-start.
export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="bl-hero" id="top" aria-labelledby="bl-hero-title">
      <div className="bl-hero-inner">
        <div className="bl-hero-copy">
          <p className="bl-eyebrow">BaddieLink · Free Link in Bio</p>
          <h1 id="bl-hero-title" className="bl-h1">Your Link.<br />Your Look.<br />Your <em>World.</em></h1>
          <p className="bl-lede">More Than a Link in Bio. Your Own Digital Identity.</p>
          <div className="bl-hero-ctas">
            <Link to="/register" className="bl-cta-primary">Create Your Free BaddieLink</Link>
            <Link to="/pricing" className="bl-cta-secondary">Explore Premium</Link>
          </div>
          <HomeUsernameBar />
          <HomePlanNote />
          {!isAuthenticated && <p className="bl-hero-login">Already have a BaddieLink? <Link to="/login">Log in</Link></p>}
        </div>
        <HomeHeroStage />
      </div>
    </section>
  );
}