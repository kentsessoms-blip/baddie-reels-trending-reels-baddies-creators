import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

// Top bar of the premium homepage. Every link goes to a page that already
// exists: the directory, the Reels feed, the account dashboard and sign-up.
export default function PremiumNav() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="pr-nav">
      <div className="pr-wrap">
        <Link to="/" className="pr-logo" aria-label="BaddieLink home">
          <span className="pr-symbol">B</span>BADDIE<em>LINK</em>
        </Link>
        <nav className={`pr-navlinks${open ? " pr-open" : ""}`} id="pr-navigation">
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/links" onClick={() => setOpen(false)}>Explore</Link>
          <Link to="/reels" onClick={() => setOpen(false)}>Reels</Link>
          <a href="#pr-features" onClick={() => setOpen(false)}>Features</a>
        </nav>
        <div className="pr-actions">
          <Link to={user ? "/dashboard" : "/login"} className="pr-plain">
            {user ? "My profile" : "Log in"}
          </Link>
          <Link to="/register" className="pr-btn">Get started</Link>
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