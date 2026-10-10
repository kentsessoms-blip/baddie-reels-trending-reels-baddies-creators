import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Image } from "@/components/ui/image";
import CreatorPhotoBand from "@/components/baddietap/CreatorPhotoBand";
import { Crown, Menu, X, User, QrCode, Nfc, TrendingUp, Link2, BarChart3, Palette, Pencil, CreditCard, Smartphone, ArrowRight, ArrowDown, Gem } from "lucide-react";
import { base44 } from "@/api/base44Client";
import "@/pages/baddietap-redesign.css";

const heroImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/339f936a6_generated_image.png";
const finalCtaImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/cf963223b_generated_image.png";

const cardImages = {
  "Classic Black": "https://media.base44.com/images/public/6ab041b4a106539f0880807e/27884e6a5_generated_image.png",
  "Rose Gold": "https://media.base44.com/images/public/6ab041b4a106539f0880807e/ee2f6a762_generated_image.png",
  "Clean White": "https://media.base44.com/images/public/6ab041b4a106539f0880807e/efa822745_generated_image.png",
  "Bling Edition": "https://media.base44.com/images/public/6ab041b4a106539f0880807e/7c82f2044_generated_image.png",
};

const NAV_LINKS = [["Home", "/"], ["Features", "/features"], ["NFC Cards", "/order"], ["For Creators", "/creator-link-in-bio"], ["Pricing", "/pricing"], ["FAQ", "/help"]];

const FOOTER_GROUPS = [
  { title: "BaddieLink", links: [["Create profile", "/register"], ["Features", "/features"], ["How it works", "/how-it-works"], ["Pricing", "/pricing"], ["Link in bio", "/link-in-bio"], ["Digital profile", "/digital-profile"], ["Log in", "/login"]] },
  { title: "Link in Bio", links: [["Free link in bio", "/link-in-bio"], ["Instagram link in bio", "/instagram-link-in-bio"], ["TikTok link in bio", "/tiktok-link-in-bio"], ["Creator link in bio", "/creator-link-in-bio"], ["Linktree alternative", "/linktree-alternative"], ["Beacons alternative", "/beacons-alternative"]] },
  { title: "Shop", links: [["Cards & keychains", "/tap"], ["Activate my card", "/register-card"], ["Phone sticker", "/#tap-offer"]] },
  { title: "Explore", links: [["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["California", "/california"], ["Vegas", "/vegas"], ["HBCU Baddies", "/hbcu-baddies"]] },
  { title: "Support", links: [["Help center", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]] },
];

const stats = [
  { icon: User, label: "Free Profile" },
  { icon: QrCode, label: "Free QR Code" },
  { icon: Nfc, label: "NFC Cards Optional" },
  { icon: TrendingUp, label: "Track Your Growth" },
];

const features = [
  { icon: Link2, title: "All Your Links", text: "Share social media, music, content, and more in one place." },
  { icon: Nfc, title: "NFC Technology", text: "Tap your card to compatible phones to share your profile. Tap support depends on the phone." },
  { icon: QrCode, title: "QR Code Ready", text: "No NFC? They can scan your QR code instead." },
  { icon: BarChart3, title: "Real Analytics", text: "Track profile views, link clicks, and audience growth." },
  { icon: Palette, title: "Customizable", text: "Photos, videos, themes, and colors to match your brand." },
];

const cardVariants = [
  { name: "Classic Black", desc: "Black card design with pink branding accent." },
  { name: "Rose Gold", desc: "Rose gold inspired design." },
  { name: "Clean White", desc: "Minimalist white with pink logo accent." },
  { name: "Bling Edition", desc: "Sparkle-inspired accent design." },
];

const steps = [
  { num: 1, icon: Pencil, title: "Create Your Profile", text: "Set up your BaddieTap profile with all your links." },
  { num: 2, icon: CreditCard, title: "Get Your NFC Card", text: "Order a premium NFC card or use your free QR code." },
  { num: 3, icon: Smartphone, title: "Tap or Scan", text: "Tap your card or scan your QR to share instantly." },
  { num: 4, icon: TrendingUp, title: "Grow Your Audience", text: "Track views, clicks, and grow your following." },
];

const phoneLinks = ["📸 Instagram", "🎵 TikTok", "▶️ YouTube", "🛍️ Shop", "🔗 Website", "💬 Contact"];

export default function BaddieTap() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { base44.analytics.track({ eventName: "baddietap_page_viewed" }); }, []);
  const [accountLabel, accountTo] = isAuthenticated ? ["My Account", "/dashboard"] : ["Log In", "/login"];

  return (
    <div className="bt3-page">
      {/* Nav */}
      <header className="bt3-nav">
        <Link to="/" className="bt3-logo">BADDIE <span className="bt3-logo-tap"><Crown size={14} />TAP</span></Link>
        <nav className="bt3-nl" aria-label="Main">
          {NAV_LINKS.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>
        <div className="bt3-na">
          <Link to={accountTo} className="bt3-btn bt3-btn-out">{accountLabel}</Link>
          {!isAuthenticated && <Link to="/register" className="bt3-btn bt3-btn-fill">Create My BaddieTap</Link>}
          <button type="button" className="bt3-menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
      {menuOpen && (
        <nav className="bt3-mobile-sheet" aria-label="Mobile">
          {NAV_LINKS.map(([label, to]) => <Link key={label} to={to} onClick={() => setMenuOpen(false)}>{label}</Link>)}
          <Link to={accountTo} onClick={() => setMenuOpen(false)}>{accountLabel}</Link>
        </nav>
      )}

      {/* Hero */}
      <section className="bt3-hero" id="top">
        <div className="bt3-fi">
          <h1 className="bt3-h1">Your World. <span>One Tap Away.</span></h1>
          <p className="bt3-lead">The digital business card made for creators, influencers and entrepreneurs. Share your links, grow your audience and connect instantly with BaddieTap.</p>
          <div className="bt3-acts">
            <Link to="/register" className="bt3-btn bt3-btn-fill">Create My Free BaddieTap <ArrowRight size={15} /></Link>
            <Link to="/how-it-works" className="bt3-btn bt3-btn-out">See How It Works</Link>
          </div>
          <div className="bt3-stats">
            {stats.map(({ icon: Icon, label }) => (
              <div key={label} className="bt3-stat"><Icon /><span>{label}</span></div>
            ))}
          </div>
        </div>
        <div className="bt3-hero-visual bt3-fi bt3-d2">
          <div className="bt3-hero-photo"><Image src={heroImage} alt="Creator holding BaddieTap NFC card" fittingType="fill" focalPointX={0.85} focalPointY={0.35} /></div>
          <div className="bt3-phone-overlay">
            <div className="bt3-phone-speaker" />
            <div className="bt3-phone-av">J</div>
            <div className="bt3-phone-name">Jasmine <span className="bt3-phone-badge"><Gem size={9} /></span></div>
            <p className="bt3-phone-bio">Your beauty. Your business. Your world.</p>
            <div className="bt3-phone-links">
              {phoneLinks.map(l => <span key={l}>{l}</span>)}
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <div className="bt3-feat">
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title}>
            <Icon />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>

      {/* NFC Cards */}
      <section className="bt3-sec" id="cards">
        <div className="bt3-st">
          <h2 className="bt3-h2">Premium <span>NFC Cards</span></h2>
          <p>Make a lasting impression with our premium NFC cards.</p>
        </div>
        <div className="bt3-cards">
          {cardVariants.map(({ name, desc }) => (
            <article key={name} className="bt3-card-prod">
              <div className="bt3-card-img"><Image src={cardImages[name]} alt={`${name} NFC card`} fittingType="fill" /></div>
              <div className="bt3-card-info">
                <h3>{name}</h3>
                <p>{desc}</p>
                <span className="bt3-btn bt3-btn-out bt3-coming-soon">Coming Soon</span>
              </div>
            </article>
          ))}
        </div>
        <p className="bt3-cards-note">Card ordering opens once supplier verification and pricing are confirmed. Your free BaddieLink profile and QR code work without a card.</p>
      </section>

      {/* How It Works */}
      <section className="bt3-sec" id="how" style={{ borderTop: "1px solid rgba(255,255,255,.08)" }}>
        <div className="bt3-st">
          <h2 className="bt3-h2">How It <span>Works</span></h2>
        </div>
        <div className="bt3-steps">
          {steps.map(({ num, icon: Icon, title, text }, i) => (
            <React.Fragment key={num}>
              <div className="bt3-step">
                <div className="bt3-step-num">{num}</div>
                <Icon />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              {i < steps.length - 1 && <div className="bt3-step-arrow"><ArrowRight size={20} className="bt3-arrow-desktop" /><ArrowDown size={20} className="bt3-arrow-mobile" /></div>}
            </React.Fragment>
          ))}
        </div>
      </section>

      <CreatorPhotoBand />

      {/* Final CTA */}
      <section className="bt3-final">
        <div className="bt3-final-photo"><Image src={finalCtaImage} alt="Creator holding Classic Black BaddieTap card" fittingType="fill" focalPointX={0.5} focalPointY={0.35} loading="eager" /></div>
        <div>
          <p className="bt3-final-kick">More Than a Link. It's a Lifestyle.</p>
          <h2>Join creators sharing their world with one tap.</h2>
          <p>Build your BaddieLink profile, connect with your audience, and share your world. It's free to start — NFC cards are optional and coming soon.</p>
          <Link to="/register" className="bt3-btn bt3-btn-fill">Join BaddieTap Free <ArrowRight size={15} /></Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bt3-ft">
        <div>
          <Link to="/" className="bt3-logo">BADDIE <span className="bt3-logo-tap"><Crown size={14} />TAP</span></Link>
          <p>Your Link. Your Look. Your World. One profile for everything you do.</p>
        </div>
        <div className="bt3-fgrid">
          {FOOTER_GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h4>{g.title}</h4>
              {g.links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
            </nav>
          ))}
        </div>
        <p className="bt3-cpy">© {new Date().getFullYear()} BaddieLink. One link. One profile. Every way to connect.</p>
      </footer>
    </div>
  );
}