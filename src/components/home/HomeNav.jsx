import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";
import "@/components/home/bl-nav.css";

// Section links on the homepage plus a real Shop destination (/tap, the
// separate BaddieTap hardware page). One primary Start Free CTA.
const LINKS = [["Profile", "/#profile"], ["AI", "/#ai"], ["Shorts", "/#shorts"], ["Pricing", "/#pricing"], ["Shop", "/tap"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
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
          <button type="button" className="bl-nav-menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="bl-nav-sheet" onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="bl-nav-sheet" className="bl-nav-sheet" aria-label="Mobile">
          {LINKS.map(([label, to]) => <Link key={label} to={to} onClick={close}>{label}</Link>)}
          <Link to={accountTo} onClick={close}>{accountLabel}</Link>
        </nav>
      )}
    </header>
  );
}