import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import "@/components/home/bl-nav.css";

// Section links on the homepage plus a real Shop destination (/tap, the
// separate BaddieTap hardware page). One primary Start Free CTA.
const LINKS = [["Features", "/features"], ["Pricing", "/pricing"], ["How it works", "/how-it-works"], ["Shop", "/tap"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  const [accountLabel, accountTo] = isAuthenticated ? ["My account", "/dashboard"] : ["Log in", "/login"];

  return (
    <header className="bl-nav">
      <div className="bl-nav-inner">
        <BaddieLinkWordmark />
        <nav className="bl-nav-links" aria-label="Main">
          {LINKS.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>
        <div className="bl-nav-actions">
          <Link to={accountTo} className="bl-nav-login">{accountLabel}</Link>
          {!isAuthenticated && <Link to="/register" className="bl-cta">Start Free</Link>}
          <BaddieMenuTrigger className="bl-nav-menu-btn" />
        </div>
      </div>
    </header>
  );
}