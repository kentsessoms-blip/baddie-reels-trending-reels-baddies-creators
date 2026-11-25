import React from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";

export default function ReelsLandingNav() {
  return (
    <nav className="brl-nav" aria-label="Baddie Reels">
      <Link to="/" className="brl-brand">
        <span className="brl-mark" aria-hidden="true" />
        <span className="brl-word">Baddie <em>Reels</em></span>
      </Link>
      <div className="brl-nav-links">
        <Link to="/reels" className="brl-nav-link">Watch</Link>
        <Link to="/dashboard" className="brl-nav-link">Post</Link>
        <Link to="/login" className="brl-nav-link">Log in</Link>
      </div>
      <Link to="/reels" className="brl-nav-cta">
        <Play className="h-3.5 w-3.5" aria-hidden="true" /> Watch Reels
      </Link>
    </nav>
  );
}