import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

const platforms = ["Instagram", "TikTok", "Snapchat", "YouTube", "X", "Facebook", "Website", "Cash App", "Venmo", "More"];

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/b1b25cd02_landingbaddietap.png" alt="Four BaddieTap creators holding their profiles" fittingType="fill" focalPointX={0.62} focalPointY={0.48} className="bt-hero-art" />
    <div className="bt-hero-overlay" />
    <div className="bt-hero-copy">
      <p className="bt-brand-line">BaddieTap™</p><p className="bt-kicker">TAP. CONNECT. FOLLOW.</p>
      <h1>Wanna Tap This<br /><span>Baddie?</span> 💗</h1>
      <p className="bt-hero-lead">One tap. One profile. All your links.</p>
      <p>Put your social media, contact info, content, business, and more into one BaddieTap profile. Share it with your phone, NFC card, keychain, or QR code.</p>
      <div className="bt-actions"><Link to="/register" className="bt-pill bt-large bt-primary-cta">Create Free Profile</Link><Link to="/order" className="bt-outline bt-large">Shop Baddie Tap</Link></div>
      <p className="bt-no-app"><strong>No app required</strong><span>Tap → Profile Opens → Connect</span></p>
    </div>
    <div className="bt-socials" aria-label="Supported platforms">{platforms.map((platform) => <span key={platform}>{platform}</span>)}</div>
  </section>;
}