import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Menu, X } from "lucide-react";
import "@/components/home/HomeNavSignup.css";

// Simplified navigation around actual functioning destinations.
// Shorts and AI link to real routes; voice/Shorts are labeled coming soon
// on their pages. No invented Agencies product or duplicate accounts.
const links = [["How It Works", "/#how-it-works"], ["Features", "/#features"], ["Pricing", "/pricing"], ["Shorts", "/shorts"], ["AI Assistant", "/jasmine"], ["Tap", "/#tap-offer"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="bt-nav">
    <div className="bt-nav-brand-signup">
      <Link className="bt-nav-wordmark" to="/">BaddieLink<sup>™</sup></Link>
      <Link className="bt-pill bt-nav-signup" to="/register">Start&nbsp;<strong className="text-signup-free font-black">Free</strong></Link>
    </div>
    <nav aria-label="Main navigation">{links.map(([label, href]) => <Link key={label} to={href}>{label}</Link>)}</nav>
    <div className="bt-nav-actions">
      <button type="button" className="bt-nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      <Link to={isAuthenticated ? "/dashboard" : "/login"} className="bt-login">{isAuthenticated ? "My Account" : "Login"}</Link>
    </div>
    {open && <nav className="bt-nav-mobile" aria-label="Mobile navigation">
      {links.map(([label, href]) => <Link key={label} to={href} onClick={close}>{label}</Link>)}
      <Link to={isAuthenticated ? "/dashboard" : "/login"} onClick={close}>{isAuthenticated ? "My Account" : "Login"}</Link>
      <Link to={isAuthenticated ? "/dashboard" : "/register"} className="bt-pill bt-nav-mobile-cta" onClick={close}>{isAuthenticated ? 'My Account' : <>Start&nbsp;<strong className="text-signup-free font-black">Free</strong></>}</Link>
    </nav>}
  </header>;
}