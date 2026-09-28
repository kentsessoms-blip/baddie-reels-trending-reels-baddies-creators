import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

const links = [["Create Profile", "/register"], ["Europe 🇪🇺", "/europe"], ["Africa 🌍", "/africa"], ["Asia 🌏", "/asia"], ["South America 🌎", "/south-america"], ["Florida ☀️", "/florida"], ["Pricing", "/pricing"], ["Features", "#identity"], ["Verified", "#verified"]];

export default function HomeNav() {
  const { isAuthenticated } = useAuth();
  return <header className="bt-nav">
    <a className="bt-nav-wordmark" href="#top">BaddieLink<sup>™</sup></a>
    <nav aria-label="Main navigation"><a className="active" href="#top">Home</a>{links.map(([label, href]) => href.startsWith("#") ? <a key={label} href={href}>{label}</a> : <Link key={label} to={href}>{label}</Link>)}</nav>
    <div className="bt-nav-actions">{isAuthenticated ? <Link to="/dashboard" className="bt-pill">Edit my profile</Link> : <><Link to="/login" className="bt-login">Login</Link><Link to="/register" className="bt-pill">Create Free Profile</Link></>}</div>
  </header>;
}