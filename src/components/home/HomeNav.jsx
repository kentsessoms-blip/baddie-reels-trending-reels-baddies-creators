import React from "react";
import { Link } from "react-router-dom";

const links = [["How It Works", "#features"], ["Profile", "#profile"], ["Pricing", "/pricing"], ["Products", "#cards"], ["Verified", "#verified"]];

export default function HomeNav() {
  return <header className="bt-nav">
    <a className="bt-nav-wordmark" href="#top">BaddieTap<sup>™</sup></a>
    <nav aria-label="Main navigation"><a className="active" href="#top">Home</a>{links.map(([label, href]) => href.startsWith("#") ? <a key={label} href={href}>{label}</a> : <Link key={label} to={href}>{label}</Link>)}</nav>
    <div className="bt-nav-actions"><Link to="/login" className="bt-login">Login</Link><Link to="/register" className="bt-pill">Create Free Profile</Link></div>
  </header>;
}