import React from "react";
import { Link } from "react-router-dom";
import { Play, Video } from "lucide-react";
import VibesCreateLink from "./VibesCreateLink";

export default function VibesWelcomeFinalCta() {
  return (
    <section className="vw-final-cta">
      <h2>Ready to find your vibe?</h2>
      <div className="vw-final-actions">
        <Link to="/vibes" className="vw-btn-primary"><Play className="h-4 w-4" /> Watch Vibes</Link>
        <VibesCreateLink className="vw-btn-outline" icon={Video} />
      </div>
    </section>
  );
}