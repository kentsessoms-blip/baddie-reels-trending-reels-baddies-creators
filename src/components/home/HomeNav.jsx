import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

const links = [["Features", "#features"], ["Cards", "#cards"], ["Pricing", "#pricing"], ["Gallery", "#gallery"], ["FAQ", "#faq"]];

export default function HomeNav() {
  return <header className="bt-nav">
    <Link to="/" aria-label="BaddieTap home"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="BaddieTap" fittingType="fit" className="bt-logo" /></Link>
    <nav aria-label="Main navigation"><a className="active" href="#top">Home</a>{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
    <div className="bt-nav-actions"><Link to="/login" className="bt-login">Login</Link><Link to="/register" className="bt-pill">Create Free Profile</Link></div>
  </header>;
}