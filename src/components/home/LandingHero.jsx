import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Instagram, Music2, Youtube, Facebook, ShoppingBag, Globe2 } from "lucide-react";

const socials = [[Instagram,"Instagram"],[Music2,"TikTok"],[Youtube,"YouTube"],[Facebook,"Facebook"],[ShoppingBag,"Shop"],[Globe2,"Website"]];

export default function LandingHero() {
  return <section className="bt-hero" id="top">
    <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/701ccb159_landingbaddietap.png" alt="Four BaddieTap creators holding their phones" fittingType="fill" focalPointX={0.64} focalPointY={0.5} className="bt-hero-art" />
    <div className="bt-hero-overlay" />
    <div className="bt-hero-copy"><p className="bt-kicker">TAP. CONNECT. FOLLOW.</p><p className="bt-catchphrase">You wanna Tap the Baddie? <strong>BaddieTap.com</strong></p><h1>Your profile.<br />Your links.<br /><span>Your movement.</span></h1><p>One tap opens your world. Share your socials, content, shop, and contact details from one unforgettable profile.</p>
      <div className="bt-actions"><Link to="/register" className="bt-pill bt-large">Create Your Baddie Profile →</Link><Link to="/order" className="bt-outline bt-large">Order a Baddie Tap</Link></div>
    </div>
    <div className="bt-socials">{socials.map(([Icon,label]) => <span key={label}><Icon />{label}</span>)}<strong>AND MORE…</strong></div>
  </section>;
}