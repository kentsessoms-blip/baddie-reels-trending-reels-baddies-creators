import React from "react";
import { Link } from "react-router-dom";
import HeroProductVisual from "@/components/home/HeroProductVisual";
import SignupOffer from "@/components/home/SignupOffer";
import "@/components/home/LandingHeroOffer.css";

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <div className="bt-hero-top-offer"><SignupOffer /></div>
    <div className="bt-hero-copy"><p className="bt-wordmark">BaddieTap<sup>™</sup></p><p className="bt-kicker">THE TAP. THE CONNECTION. YOUR PROFILE.</p><h1>Tap. Connect.<br /><span>Be Remembered.</span></h1><p className="bt-hero-lead">BaddieTap is the NFC product and tap/share technology. BaddieLink is your digital profile that opens when someone taps, scans, or follows your shared link.</p><SignupOffer /><p className="bt-no-app">One account. One profile. Every way to connect. <Link to="/#cards" className="bt-no-app-link">Shop BaddieTap NFC</Link></p></div><HeroProductVisual />
  </section>;
}