import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Menu, X } from "lucide-react";

const links = [["Create Profile", "/register"], ["Shorts", "/shorts"], ["Europe 🇪🇺", "/europe"], ["Africa 🌍", "/africa"], ["Asia 🌏", "/asia"], ["South America 🌎", "/south-america"], ["Florida ☀️", "/florida"], ["Pricing", "/pricing"], ["Features", "#identity"], ["Verified", "#verified"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="bt-nav">
    <a className="bt-nav-wordmark" href="#top">BaddieLink<sup>™</sup></a>
    <nav aria-label="Main navigation"><a className="active" href="#top">Home</a>{links.map(([label, href]) => href.startsWith("#") ? <a key={label} href={href}>{label}</a> : <Link key={label} to={href}>{label}</Link>)}</nav>
    <div className="bt-nav-actions">
      <button type="button" className="bt-nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      {isAuthenticated ? <Link to="/dashboard" className="bt-pill">Edit my profile</Link> : <><Link to="/login" className="bt-login">Login</Link><Link to="/register" className="bt-pill">Create Free Profile</Link></>}
    </div>
    {open && <div className="bt-nav-mobile" role="menu">
      {isAuthenticated
        ? <Link to="/dashboard" className="bt-pill bt-nav-mobile-cta" onClick={close}>Edit my profile</Link>
        : <Link to="/register" className="bt-pill bt-nav-mobile-cta" onClick={close}>Create Free Profile</Link>}
      <a className="active" href="#top" onClick={close}>Home</a>
      {links.filter(([, href]) => href !== "/register").map(([label, href]) => href.startsWith("#") ? <a key={label} href={href} onClick={close}>{label}</a> : <Link key={label} to={href} onClick={close}>{label}</Link>)}
    </div>}
  </header>;
}