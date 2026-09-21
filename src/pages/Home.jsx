import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function Home() {
  const [demo, setDemo] = useState(null);

  useEffect(() => {
    base44.entities.BaddieProfile.filter({ username: "jasmine" })
      .then((r) => r[0] && setDemo(r[0]))
      .catch(() => {});
  }, []);

  return (
    <div className="bc-home">
      <header className="bc-home-nav">
        <Link to="/" className="bc-home-brand" aria-label="Baddie.Cards home">
          <Image
            src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png"
            alt="Baddie.Cards"
            fittingType="fit"
            className="bc-home-logo"
          />
        </Link>
        <nav className="bc-home-links">
          <Link to="/jasmine">Demo</Link>
          <Link to="/dashboard" className="bc-home-dash">Dashboard</Link>
        </nav>
      </header>

      <main>
        <section className="bc-home-hero">
          <div className="bc-home-hero-copy">
            <div className="bc-home-eyebrow">✦ One tap. One card. Your whole world.</div>
            <h1 className="bc-home-h1">Your vibe,<br /><span>in one tap.</span></h1>
            <p>Baddie.Card is an NFC card that opens your personal profile — links, socials, booking, payments, music, and more. Change everything anytime, without reprogramming the card.</p>
            <div className="bc-home-actions">
              <Link to="/dashboard" className="bc-home-action bc-home-primary">Build your profile <b>→</b></Link>
              <Link to="/order" className="bc-home-action bc-home-secondary">Order your card</Link>
              {demo && (
                <Link to={`/${demo.username}`} className="bc-home-action bc-home-secondary">See a live demo</Link>
              )}
            </div>
          </div>
          <div className="bc-home-phone-wrap">
            <div className="bc-home-phone">
              <div className="bc-home-screen">
                <div className="bc-home-avatar">J</div>
                <div className="bc-home-name">Jasmine <span className="bc-home-verify">✓</span></div>
                <div className="bc-home-sub">LA baddie • bookings open</div>
                <div className="bc-home-phone-links">
                  <div>Instagram</div>
                  <div>TikTok</div>
                  <div>Cash App</div>
                  <div>Book me</div>
                  <div>Spotify</div>
                </div>
              </div>
            </div>
            <div className="bc-home-glow-card">
              <img src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/c9b064e82_baddiecard.png" alt="" className="bc-home-glow-card-logo" />
            </div>
          </div>
        </section>

        <section className="bc-home-features">
          <h2 className="bc-home-section-title">Features</h2>
          <div className="bc-home-feature-grid">
            <article className="bc-home-feature">
              <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/d0b8d6a92_generated_17453af0.jpg" alt="" fittingType="fill" className="bc-home-feature-img" />
              <h3>NFC tap to profile</h3>
              <p>Tap the card on any phone — your profile opens instantly. The chip points to your URL, not a fixed social.</p>
            </article>
            <article className="bc-home-feature">
              <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/8166fa4ba_generated_ec3176a4.jpg" alt="" fittingType="fill" className="bc-home-feature-img" />
              <h3>Fully you</h3>
              <p>Themes, colors, background, photo. Toggle any link on or off. Reorder, schedule, go private.</p>
            </article>
            <article className="bc-home-feature">
              <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/ec6455629_generated_4ebc0648.jpg" alt="" fittingType="fill" className="bc-home-feature-img" />
              <h3>See what works</h3>
              <p>Profile views, taps, scans, and most-clicked links — all in your dashboard.</p>
            </article>
          </div>
        </section>

        <div className="bc-home-marquee">
          <div className="bc-home-marquee-track">
            <span>NFC tap to profile</span><span>✦</span><span>Fully you</span><span>✦</span><span>See what works</span><span>✦</span><span>NFC tap to profile</span><span>✦</span><span>Fully you</span><span>✦</span><span>See what works</span>
          </div>
        </div>
      </main>

      <footer className="bc-home-footer">
        <p>Baddie.Card — your vibe, in one tap.</p>
      </footer>
    </div>
  );
}