import React from "react";
import { Link } from "react-router-dom";
import { Play, Video } from "lucide-react";
import VibesBrandVideo from "./VibesBrandVideo";

const VIDEO_SRC = "https://base44.app/api/apps/6a55b9e7ca2863b45c4f7bdf/files/mp/public/6a55b9e7ca2863b45c4f7bdf/adf228aee_baddievibes-brand-intro.mp4";
const POSTER_SRC = "https://base44.app/api/apps/6a55b9e7ca2863b45c4f7bdf/files/mp/public/6a55b9e7ca2863b45c4f7bdf/b06a93b3c_baddievibes-brand-intro-poster.jpg";

export default function VibesWelcomeHero() {
  return (
    <section className="vw-hero">
      <div className="vw-hero-copy">
        <p className="vw-kicker">BaddieVibes</p>
        <h1>Your Vibe. Your Videos. <span>Your World.</span></h1>
        <p className="vw-hero-sub">Watch short videos. Share your moments. Find your vibe.</p>
        <div className="vw-hero-actions">
          <Link to="/vibes" className="vw-btn-primary"><Play className="h-4 w-4" /> Watch Vibes</Link>
          <Link to="/dashboard" className="vw-btn-outline"><Video className="h-4 w-4" /> Create a Vibe</Link>
        </div>
      </div>
      <div className="vw-hero-video">
        <VibesBrandVideo src={VIDEO_SRC} poster={POSTER_SRC} />
      </div>
    </section>
  );
}