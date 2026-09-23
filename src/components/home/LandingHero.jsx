import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

const platforms = ["Instagram", "TikTok", "Snapchat", "YouTube", "X", "Facebook", "Website", "Cash App", "Venmo", "More"];

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/b1b25cd02_landingbaddietap.png" alt="BaddieTap creators sharing their profiles" fittingType="fill" focalPointX={0.62} focalPointY={0.48} className="bt-hero-art" />
    <div className="bt-hero-overlay" />
    <div className="bt-hero-copy">
      <p className="bt-brand-line">BADDIE TAP</p>
      <p className="bt-kicker">TAP. CONNECT. FOLLOW.</p>
      <h1>Your profile,<br /><span>one tap away.</span></h1>
      <p className="bt-hero-lead">One link. Your whole world.</p>
      <p>Create your free BaddieTap profile and share one link for your socials, contact, content, and business. Add an NFC card or keyring whenever you're ready.</p>
      <div className="bt-actions"><Link to="/register" className="bt-pill bt-large bt-primary-cta">Create Free Profile</Link><a href="#cards" className="bt-outline bt-large">Explore NFC Cards</a></div>
      <p className="bt-no-app"><strong>No app required.</strong><span>Just tap and connect.</span></p>
    </div>
    <div className="bt-socials" aria-label="Supported platforms">{platforms.map((platform) => <span key={platform}>{platform}</span>)}</div>
  </section>;
}