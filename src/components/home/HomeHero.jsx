import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import HomeUsernameBar from "@/components/home/HomeUsernameBar";
import HomePlanNote from "@/components/home/HomePlanNote";
import HomeHeroStage from "@/components/home/HomeHeroStage";
import "@/components/home/bl-hero.css";

// Approved headline. The voice headline stays deferred: visitor voice is not
// configured, so nothing here implies a live voice or personal AI experience.
export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="bl-hero" id="top" aria-labelledby="bl-hero-title">
      <div className="bl-hero-inner">
        <div className="bl-hero-copy">
          <p className="bl-eyebrow">BaddieLink · Link in bio</p>
          <h1 id="bl-hero-title" className="bl-h1">Your Link.<br />Your Look.<br />Your <em>World.</em></h1>
          <p className="bl-lede">One profile for your socials, shop, bookings and contact. Share it by link, QR code or an optional tap.</p>
          <HomeUsernameBar />
          <HomePlanNote />
          {!isAuthenticated && <p className="bl-hero-login">Already have a BaddieLink? <Link to="/login">Log in</Link></p>}
        </div>
        <HomeHeroStage />
      </div>
    </section>
  );
}