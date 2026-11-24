import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Nfc, QrCode } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function TapInHero({ destination, signedIn }) {
  return <section className="ti-hero">
    <div className="ti-hero-copy">
      <p className="ti-kicker"><span /> REAL PEOPLE. REAL CONNECTIONS.</p>
      <h1>Don’t just<br />show up.<br /><em>Tap in.</em></h1>
      <p className="ti-lead">The introduction is just the beginning. Put your links, your business, and your world in their hands with one profile.</p>
      <div className="ti-actions"><Link className="ti-button" to={destination}>{signedIn ? "Open my dashboard" : "Create my free profile"}<ArrowUpRight size={19} /></Link><Link className="ti-text-link" to="/tap">Discover BaddieTap <ArrowUpRight size={16} /></Link><a className="ti-text-link" href="https://baddievibes.tv/vibes">Watch Baddie Reels <ArrowUpRight size={16} /></a></div>
      <p className="ti-fine">Free to start. Share by link or QR. NFC products are optional.</p>
    </div>
    <div className="ti-visual">
      <Image className="ti-hero-image" src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/339f936a6_generated_image.png" alt="Creator holding a BaddieTap NFC card" fittingType="fill" focalPointX={0.78} focalPointY={0.35} loading="eager" />
      <div className="ti-photo-caption"><span>FROM “NICE TO MEET YOU”</span><strong>to “let’s stay connected.”</strong></div>
      <div className="ti-photo-tools" aria-label="Share by NFC or QR"><Nfc size={20} /><span /><QrCode size={20} /></div>
    </div>
  </section>;
}