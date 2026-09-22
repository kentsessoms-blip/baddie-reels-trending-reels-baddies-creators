import React from "react";
import { Link } from "react-router-dom";

const links = [["Features", "#features"], ["Cards", "#cards"], ["Pricing", "#pricing"], ["Gallery", "#gallery"], ["FAQ", "#faq"]];

export default function HomeNav() {
  return <header className="bt-nav">
    <nav aria-label="Main navigation"><a className="active" href="#top">Home</a>{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
    <div className="bt-nav-actions"><Link to="/login" className="bt-login">Login</Link><Link to="/register" className="bt-pill">Create Free Profile</Link></div>
  </header>;
}