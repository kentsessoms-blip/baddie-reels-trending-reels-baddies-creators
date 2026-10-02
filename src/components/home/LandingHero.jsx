import React from "react";
import { Link } from "react-router-dom";
import HeroProductVisual from "@/components/home/HeroProductVisual";

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <div className="bt-hero-copy"><p className="bt-wordmark">BaddieTap<sup>™</sup></p><p className="bt-kicker">THE TAP. THE CONNECTION. YOUR PROFILE.</p><h1>Tap. Connect.<br /><span>Be Remembered.</span></h1><p className="bt-hero-lead">BaddieTap is the NFC product and tap/share technology. BaddieLink is your digital profile that opens when someone taps, scans, or follows your shared link.</p><div className="bt-actions"><Link to="/#cards" className="bt-pill bt-large bt-primary-cta">Shop BaddieTap</Link><Link to="/register" className="bt-outline bt-large">Create Your BaddieLink</Link></div><p className="bt-no-app">One account. One profile. Every way to connect.</p></div><HeroProductVisual />
  </section>;
}