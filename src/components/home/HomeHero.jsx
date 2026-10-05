import React from "react";
import { Link } from "react-router-dom";
import HomeHeroArt from "@/components/home/HomeHeroArt";
import HomeUsernameBar from "@/components/home/HomeUsernameBar";
import HomePhonePreview from "@/components/home/HomePhonePreview";
import "@/components/home/home-cinematic.css";

// Cinematic homepage hero. Headline uses the approved "Your Link. Your Look.
// Your World." because the visitor-facing Jasmine voice experience is not
// verified (provider unconfigured). Voice is labeled "Coming soon".
export default function HomeHero() {
  return (
    <section className="cine-hero" id="top">
      <HomeHeroArt />
      <div className="cine-shade" />
      <div className="cine-content">
        <div className="cine-copy">
          <p className="cine-kicker">Smart digital identity</p>
          <h1 className="cine-headline">Your Link.<br />Your Look.<br /><span>Your World.</span></h1>
          <p className="cine-sub">
            One link for everything you do. A personal AI assistant that answers for you when you can't. An optional NFC tap so the right people find you in person.
          </p>
          <HomeUsernameBar />
          <div className="cine-secondary">
            <span className="cine-login">Already have one? <Link to="/login">Log in</Link></span>
          </div>
        </div>
        <HomePhonePreview />
      </div>
    </section>
  );
}