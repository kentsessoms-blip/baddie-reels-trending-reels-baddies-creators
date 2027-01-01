import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import BaddieBrand from "@/components/brand/BaddieBrand";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import { isBaddieLinkHost } from "@/lib/baddielinkHost";

// Top bar of the premium homepage. Every link goes to a page that already
// exists: the directory, the Reels feed, the account dashboard and sign-up.
export default function PremiumNav() {
  const { user } = useAuth();
  const linkHost = isBaddieLinkHost();

  return (
    <header className="pr-nav">
      <div className="pr-wrap">
        <BaddieBrand to={linkHost ? "/baddielink" : "/"} suffix={linkHost ? "Link" : ".id"} />
        <nav className="pr-navlinks" aria-label="Featured destinations">
          <Link to="/baddielink">BaddieLink</Link>
          <Link to="/tap">BaddieTap</Link>
          <Link to="/reels">Watch Reels</Link>
          <Link to="/people/find">Find People</Link>
          <Link to="/pricing">Pricing</Link>
        </nav>
        <div className="pr-actions">
          {!user && <Link to="/login" className="pr-plain">Log in</Link>}
          <Link to={user ? "/dashboard" : "/register"} className="pr-btn">{user ? "My Studio" : "Get started"}</Link>
          <BaddieMenuTrigger className="pr-menu" />
        </div>
      </div>
    </header>
  );
}