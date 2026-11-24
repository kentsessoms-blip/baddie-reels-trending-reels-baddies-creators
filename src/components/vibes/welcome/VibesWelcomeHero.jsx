import React from "react";
import { Link } from "react-router-dom";
import { Play, Video } from "lucide-react";
import VibesPhoneMock from "./VibesPhoneMock";
import VibesCreateLink from "./VibesCreateLink";

const ROOFTOP_PARTY = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6af519080_generated_image.png";

export default function VibesWelcomeHero() {
  return (
    <section className="vw-hero">
      <div className="vw-hero-copy">
        <p className="vw-kicker">Baddie Reels</p>
        <h1>Your Vibe. Your Videos. <span>Your World.</span></h1>
        <p className="vw-hero-sub">Watch short videos. Share your moments. Find your vibe.</p>
        <div className="vw-hero-actions">
          <Link to="/vibes" className="vw-btn-primary"><Play className="h-4 w-4" /> Watch Vibes</Link>
          <VibesCreateLink className="vw-btn-outline" icon={Video} />
        </div>
      </div>
      <div className="vw-hero-visual">
        <VibesPhoneMock image={ROOFTOP_PARTY} />
      </div>
    </section>
  );
}