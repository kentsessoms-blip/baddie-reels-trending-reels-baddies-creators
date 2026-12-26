import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import BaddieBrand from "@/components/brand/BaddieBrand";

// Top bar of the premium homepage. Every link goes to a page that already
// exists: the directory, the Reels feed, the account dashboard and sign-up.
export default function PremiumNav() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="pr-nav">
      <div className="pr-wrap">
        <BaddieBrand to="/baddielink" suffix="Link" />
        <nav className={`pr-navlinks${open ? " pr-open" : ""}`} id="pr-navigation">
          <Link to="/baddielink" onClick={() => setOpen(false)}>BaddieLink</Link>
          <Link to="/tap" onClick={() => setOpen(false)}>BaddieTap</Link>
          <Link to="/reels" onClick={() => setOpen(false)}>Watch Reels</Link>
          <Link to="/creators/discover" onClick={() => setOpen(false)}>Discover</Link>
          <Link to="/pricing" onClick={() => setOpen(false)}>Pricing</Link>
        </nav>
        <div className="pr-actions">
          {!user && <Link to="/login" className="pr-plain">Log in</Link>}
          <Link to={user ? "/dashboard" : "/register"} className="pr-btn">{user ? "My Studio" : "Get started"}</Link>
          <button
            type="button"
            className="pr-menu"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
