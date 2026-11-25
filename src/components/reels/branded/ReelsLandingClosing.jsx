import React from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";

export default function ReelsLandingClosing() {
  const year = new Date().getFullYear();
  return (
    <>
      <section className="brl-closing">
        <p className="brl-kicker">Tap In</p>
        <h2 className="brl-h2">Your next reel already has an audience.</h2>
        <p className="brl-lead">
          Watch what Baddie creators are posting, or put your own reel in front of them and let
          your profile do the rest.
        </p>
        <div className="brl-actions">
          <Link to="/reels" className="brl-btn brl-btn-primary">
            <Play className="h-4 w-4" aria-hidden="true" /> Watch Baddie Reels
          </Link>
          <Link to="/register" className="brl-btn brl-btn-glass">Create Your Profile</Link>
        </div>
      </section>

      <footer className="brl-foot">
        <Link to="/" className="brl-brand">
          <span className="brl-mark" aria-hidden="true" />
          <span className="brl-word">Baddie <em>Reels</em></span>
        </Link>
        <p className="brl-foot-tag">Short video, one profile, the whole BaddieLink ecosystem.</p>
        <nav className="brl-foot-links" aria-label="Baddie Reels footer">
          <Link to="/reels">Watch Reels</Link>
          <Link to="/register">Create a Profile</Link>
          <Link to="/login">Log In</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms-of-use">Terms</Link>
        </nav>
        <p className="brl-foot-fine">© {year} Baddie Reels · Part of the BaddieLink ecosystem</p>
      </footer>
    </>
  );
}