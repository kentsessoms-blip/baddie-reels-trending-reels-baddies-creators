import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Layers, QrCode } from "lucide-react";
import BaddieLinkPhoneMock from "@/components/home/BaddieLinkPhoneMock";

// Above the fold: the headline and both CTAs own the left column, the profile
// mockup owns the right one. Neither can overlap the other.
export default function HomeHero() {
  return (
    <section className="blh-hero" id="top" aria-labelledby="blh-hero-title">
      <div className="blh-shell blh-hero-grid">
        <div className="blh-hero-copy">
          <p className="blh-eyebrow">BaddieLink · Link in bio</p>
          <h1 id="blh-hero-title" className="blh-h1">
            One link.<br />Your whole <em>world.</em>
          </h1>
          <p className="blh-lede">
            Your socials, reels, shop, bookings, tips and BaddieTap behind one profile you control.
            Free to start, ready in minutes.
          </p>
          <div className="blh-hero-ctas">
            <Link to="/register" className="blh-btn blh-btn-primary">
              Create your BaddieLink <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#creators" className="blh-btn blh-btn-ghost">See an example</a>
          </div>
          <ul className="blh-hero-meta">
            <li><Check size={14} aria-hidden="true" />Free to start</li>
            <li><Check size={14} aria-hidden="true" />No app needed</li>
            <li><Check size={14} aria-hidden="true" />One Baddie login</li>
          </ul>
        </div>

        <div className="blh-hero-media">
          <BaddieLinkPhoneMock />
          <div className="blh-hero-chips">
            <span className="blh-hero-chip"><Layers size={15} aria-hidden="true" />One profile</span>
            <span className="blh-hero-chip"><QrCode size={15} aria-hidden="true" />Share by link or card</span>
          </div>
        </div>
      </div>
    </section>
  );
}