import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";

export default function PremiumNav() {
  const { user } = useAuth();
  return (
    <header className="pr-nav">
      <div className="pr-wrap">
        <Link to="/baddielink" className="pr-logo" aria-label="BaddieLink home">
          <span className="pr-symbol">B</span>BADDIE<em>LINK</em>
        </Link>
        <nav className="pr-navlinks" aria-label="BaddieLink navigation">
          <Link to="/link-in-bio">Link in bio</Link>
          <Link to="/reels">Reels</Link>
          <a href="#pr-explore">Explore</a>
          <a href="#pr-templates">Templates</a>
          <Link to="/pricing">Pricing</Link>
        </nav>
        <div className="pr-actions">
          {!user && <Link to="/login" className="pr-plain">Log in</Link>}
          <Link to={user ? "/dashboard" : "/register"} className="pr-btn">{user ? "My dashboard" : "Get started"}</Link>
          <BaddieMenuTrigger className="pr-menu-inline" />
        </div>
      </div>
    </header>
  );
}
