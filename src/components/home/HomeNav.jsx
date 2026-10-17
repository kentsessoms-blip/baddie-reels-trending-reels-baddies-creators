import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";
import "@/components/home/bl-nav.css";

// Section links on the homepage plus a real Shop destination (/tap, the
// separate BaddieTap hardware page). One primary Start Free CTA.
const LINKS = [["Features", "/features"], ["Pricing", "/#pricing"], ["How it works", "/how-it-works"], ["Shop", "/tap"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const [accountLabel, accountTo] = isAuthenticated ? ["My account", "/dashboard"] : ["Log in", "/login"];
  useEffect(() => {
    if (open) document.body.classList.add('bl-nav-menu-open');
    else document.body.classList.remove('bl-nav-menu-open');
    return () => document.body.classList.remove('bl-nav-menu-open');
  }, [open]);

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
          <span className="bl-nav-sheet-divider" />
          <Link to="/" onClick={close}>Home</Link>
          <Link to="/vibes" onClick={close}>BaddieVibes</Link>
          <Link to="/jasmine" onClick={close}>Jasmine AI</Link>
          <Link to="/register-card" onClick={close}>Activate My Card</Link>
          <Link to="/help" onClick={close}>Help Center</Link>
          <span className="bl-nav-sheet-divider" />
          <Link to="/privacy-policy" onClick={close}>Privacy Policy</Link>
          <Link to="/terms-of-use" onClick={close}>Terms of Use</Link>
          <Link to={accountTo} onClick={close}>{accountLabel}</Link>
        </nav>
      )}
    </header>
  );
}