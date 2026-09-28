import React from "react";
import { Link } from "react-router-dom";
import HeroProductVisual from "@/components/home/HeroProductVisual";

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <div className="bt-hero-copy"><p className="bt-wordmark">BaddieLink<sup>™</sup></p><p className="bt-kicker">SHARE. CONNECT. FOLLOW. LEVEL UP.</p><h1>One Link.<br /><span>Your Whole Vibe.</span></h1><p className="bt-hero-lead">Create your BaddiePage. Share one link to your socials, content, and business.</p><div className="bt-actions"><Link to="/register" className="bt-pill bt-large bt-primary-cta">Create Your BaddiePage</Link><Link to="/pricing" className="bt-outline bt-pricing-cta">View pricing</Link></div><p className="bt-no-app">No app required. Just share and connect.</p></div><HeroProductVisual />
  </section>;
}