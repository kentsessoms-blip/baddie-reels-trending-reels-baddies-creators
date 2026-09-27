import React from "react";
import { Link } from "react-router-dom";
import HeroProductVisual from "@/components/home/HeroProductVisual";

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <div className="bt-hero-copy"><p className="bt-wordmark">BaddieLink<sup>™</sup></p><p className="bt-kicker">TAP. CONNECT. FOLLOW. LEVEL UP.</p><h1>One Tap.<br /><span>Your Whole Vibe.</span></h1><p className="bt-hero-lead">Share your socials, content, shop, booking, payments and more with one tap.</p><div className="bt-actions"><Link to="/register" className="bt-pill bt-large bt-primary-cta">Create Your Baddie Page</Link><a href="#cards" className="bt-outline bt-large">Shop Baddie Cards</a></div><p className="bt-no-app">No app required. Just tap and connect.</p></div><HeroProductVisual />
  </section>;
}