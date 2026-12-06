import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";
import BaddieLinkSearch from "@/components/home/BaddieLinkSearch";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import "@/components/home/bl-nav.css";
import "@/components/home/blhome.css";

// The single BaddieLink header: wordmark, search, log in, join and the one
// shared Baddie menu. It is the only header the homepage renders.
export default function HomeNav() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="bl-nav blh-nav">
      <div className="bl-nav-inner blh-nav-inner">
        <BaddieLinkWordmark />
        <BaddieLinkSearch />
        <div className="bl-nav-actions blh-nav-actions">
          {!isAuthenticated && <Link to="/login" className="bl-nav-login">Log in</Link>}
          <Link to={isAuthenticated ? "/dashboard" : "/register"} className="bl-cta">
            {isAuthenticated ? "My BaddieLink" : "Join"}
          </Link>
          <BaddieMenuTrigger className="bl-nav-menu-btn" />
        </div>
      </div>
    </header>
  );
}