import React from "react";
import { Link } from "react-router-dom";

export default function PremiumFooter() {
  return (
    <footer className="pr-footer">
      <div className="pr-wrap">
        <Link to="/baddielink" className="pr-logo">
          <span className="pr-symbol">B</span>BADDIE<em>LINK</em>
        </Link>
        <div className="pr-footlinks">
          <Link to="/link-in-bio">Link in bio</Link>
          <Link to="/links">Network</Link>
          <Link to="/reels">Reels</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/features">Features</Link>
          <Link to="/register">Create a profile</Link>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms-of-use">Terms</Link>
        </div>
        <span className="pr-copyright">BaddieLink · baddie.id</span>
      </div>
    </footer>
  );
}