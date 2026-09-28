import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Nfc, QrCode, Link as LinkIcon, BarChart3, Gem, Heart, Users, Zap, Palette, Shield, Smartphone, Star } from "lucide-react";

const heroImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/1449768b7_generated_image.png";

const features = [
  { Icon: Nfc, title: "Tap to Share", text: "Tap your BaddieCard to any phone — your profile opens instantly. No app needed." },
  { Icon: QrCode, title: "QR Backup", text: "Every card includes a QR code so anyone can scan and connect, no NFC required." },
  { Icon: LinkIcon, title: "One Link", text: "All your socials, content, music, and business in one shareable BaddiePage." },
  { Icon: BarChart3, title: "Analytics", text: "Track taps, clicks, profile views, and top links in real time." },
];

const stats = [
  { Icon: Heart, big: "YOU", small: "YOUR BRAND" },
  { Icon: Users, big: "REAL", small: "CONNECTIONS" },
  { Icon: BarChart3, big: "MORE", small: "OPPORTUNITIES" },
];

const products = [
  { Icon: Nfc, name: "Classic NFC Card", price: "$29", desc: "Sleek black NFC card with your BaddiePage. Tap any phone to share." },
  { Icon: Gem, name: "Diamond NFC Card", price: "$49", desc: "Premium metallic finish with diamond-cut edges. Stand out at every tap." },
  { Icon: QrCode, name: "QR Card", price: "$19", desc: "No NFC? No problem. QR-coded card that links straight to your BaddiePage." },
];

export default function BaddieTap() {
  return (
    <div className="bt-landing">
      {/* Nav */}
      <header className="bt-nav">
        <a className="bt-nav-wordmark" href="#top">BaddieTap<sup>™</sup></a>
        <nav aria-label="Main navigation">
          <a className="active" href="#top">Home</a>
          <a href="#features">Features</a>
          <a href="#cards">Cards</a>
          <Link to="/pricing">Pricing</Link>
          <Link to="/register">Create Free Profile</Link>
        </nav>
        <div className="bt-nav-actions">
          <Link to="/login" className="bt-login">Login</Link>
          <Link to="/register" className="bt-pill">Get Your BaddieCard</Link>
        </div>
      </header>

      {/* Hero with the original BaddieTap catchphrase */}
      <section className="bt-hero" id="top">
        <div className="bt-hero-visual" aria-label="Two people tapping phones to connect">
          <Image src={heroImage} focalPointX={0.5} focalPointY={0.3} alt="Tap your BaddieCard to share your profile" fittingType="fill" className="bt-hero-product-photo" />
          <span className="bt-hero-visual-label">TAP · SHARE · CONNECT</span>
        </div>
        <div className="bt-hero-copy">
          <p className="bt-wordmark">BaddieTap<sup>™</sup></p>
          <p className="bt-kicker">SHARE. CONNECT. FOLLOW. LEVEL UP.</p>
          <p className="bt-catchphrase">Come Tap That Baddie<strong>One tap. One link. One vibe.</strong></p>
          <h1>Tap. <span>Connect.</span> Done.</h1>
          <p className="bt-hero-lead">Tap your BaddieCard to any phone and share your whole world — socials, content, business, and contact, all in one link.</p>
          <div className="bt-actions">
            <Link to="/register" className="bt-pill bt-large bt-primary-cta">Get Your BaddieCard</Link>
            <Link to="/pricing" className="bt-outline bt-large">See pricing</Link>
          </div>
          <p className="bt-no-app">No app required. Just tap and connect.</p>
        </div>
      </section>

      {/* Social proof strip */}
      <div className="bt-socials">
        <span><Smartphone /> <strong>NFC</strong> Built-in</span>
        <span><QrCode /> <strong>QR</strong> Backup</span>
        <span><LinkIcon /> <strong>One</strong> Link</span>
        <span><BarChart3 /> <strong>Live</strong> Analytics</span>
        <span><Gem /> <strong>Verified</strong> Badges</span>
      </div>

      {/* Feature grid */}
      <section className="bt-feature-wrap" id="features">
        <div className="bt-section-title">
          <h2>Why <span>BaddieTap</span></h2>
          <p>Everything you need to connect, in one tap.</p>
        </div>
        <div className="bt-feature-grid">
          {features.map(({ Icon, title, text }) => (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Creator section with phone mockup */}
      <section className="bt-creator">
        <div className="bt-creator-copy">
          <p className="bt-kicker">YOUR BADDIEPAGE</p>
          <h2>Your Whole <span>Vibe</span>, One Tap Away</h2>
          <p className="bt-profile-url">baddie.id/yourname</p>
          <p>Build a BaddiePage that lives behind your BaddieCard. Drop in your Instagram, TikTok, Snapchat, Pinterest, music, store, and contact — then share it all with a single tap.</p>
          <Link to="/register" className="bt-pill bt-large">Create Your BaddiePage</Link>
        </div>
        <div className="bt-profile-phone">
          <div className="bt-phone-speaker" />
          <div className="bt-profile-screen">
            <div className="bt-phone-avatar">B</div>
            <h3>@yourname <span className="bt-diamond-badge"><Gem /></span></h3>
            <p className="bt-verified-copy">VERIFIED BADDIE</p>
            <p className="bt-demo-bio">Your beauty. Your business. Your world.</p>
            <div className="bt-profile-links">
              <span>📸 Instagram</span>
              <span>🎵 TikTok</span>
              <span>👻 Snapchat</span>
              <span>🛍️ Store</span>
              <span>🔗 Website</span>
              <span>💬 Contact</span>
            </div>
          </div>
        </div>
      </section>

      {/* Products / Cards */}
      <section className="bt-products" id="cards">
        <div className="bt-section-title">
          <h2>Choose Your <span>Card</span></h2>
          <p>Physical NFC cards that link straight to your BaddiePage.</p>
        </div>
        <div className="bt-product-grid">
          {products.map(({ Icon, name, price, desc }) => (
            <article key={name}>
              <Icon />
              <h3>{name}</h3>
              <p>{desc}</p>
              <div className="bt-product-price">{price}</div>
              <Link to="/order" className="bt-pill">Order Now</Link>
            </article>
          ))}
        </div>
        <div className="bt-product-actions">
          <Link to="/pricing" className="bt-outline bt-large">Compare plans</Link>
          <Link to="/register" className="bt-pill bt-large">Create Free Profile</Link>
        </div>
      </section>

      {/* Community stats */}
      <section className="bt-community">
        <div>
          <h2>PRETTY PEOPLE MAKE<br /><span>POWERFUL CONNECTIONS</span></h2>
          <p>Your next customer, collaborator, follower, or friend should be one tap away.</p>
        </div>
        <div className="bt-community-stats">
          {stats.map(({ Icon, big, small }) => (
            <span key={big}><Icon /><b>{big}</b><small>{small}</small></span>
          ))}
        </div>
        <Link to="/register" className="bt-pill bt-large">Create Free Profile</Link>
      </section>

      {/* Final CTA */}
      <section className="bt-final-cta">
        <p className="bt-kicker">READY TO TAP IN?</p>
        <h2>Get Your <span>BaddieCard</span> Today</h2>
        <div>
          <Link to="/register" className="bt-pill bt-large bt-primary-cta">Create Free Profile</Link>
          <Link to="/order" className="bt-outline bt-large">Order a Card</Link>
        </div>
        <strong>Come Tap That Baddie.</strong>
        <p>BADDIETAP · SHARE · CONNECT · FOLLOW</p>
      </section>

      {/* Footer */}
      <footer className="bt-footer">
        <a className="bt-nav-wordmark" href="#top">BaddieTap<sup>™</sup></a>
        <nav>
          <Link to="/register">Create Profile</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/order">Order Card</Link>
          <Link to="/login">Login</Link>
        </nav>
        <div className="bt-footer-social">
          <a href="#top" aria-label="Instagram"><Star /></a>
          <a href="#top" aria-label="TikTok"><Zap /></a>
          <a href="#top" aria-label="Snapchat"><Gem /></a>
        </div>
        <p>© 2026 BADDIETAP · ALL RIGHTS RESERVED</p>
        <div className="bt-footer-legal">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-of-use">Terms of Use</Link>
        </div>
      </footer>
    </div>
  );
}