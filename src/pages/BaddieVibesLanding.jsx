import React from "react";
import { Link } from "react-router-dom";
import { Play, Heart, MessageCircle, Share2, TrendingUp, Plus, Compass, UserRound, Film, Search, Sparkles, QrCode, Nfc, Music, MapPin, Calendar, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import "@/pages/baddievibes-landing.css";

const TRENDING = [
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b86e2b83f_generated_image.png", cat: "NIGHTLIFE", caption: "When the beat drops, the city listens.", likes: "2.4K", comments: "180" },
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png", cat: "LIFESTYLE", caption: "City lights and good company. #rooftop", likes: "1.9K", comments: "142" },
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/1dd750358_generated_image.png", cat: "CREATORS", caption: "Your vibe, your card, your world. #linkinbio", likes: "1.5K", comments: "98" },
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a5df1a206_generated_image.png", cat: "GOLDEN HOUR", caption: "Catch the vibe before the sun sets.", likes: "1.2K", comments: "76" },
];

const PHONE_FEED = [
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b86e2b83f_generated_image.png", caption: "When the beat drops, the city listens. #nightlife" },
  { img: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png", caption: "City lights and good company. #rooftop" },
];

const FEATURES = [
  { icon: Film, title: "POST YOUR REELS", desc: "Drop TikTok, Instagram, and YouTube videos straight into your vibe feed — no re-uploading, no hassle." },
  { icon: TrendingUp, title: "GET DISCOVERED", desc: "Trending and Newest feeds, category tags, and search put your videos in front of the right eyes." },
  { icon: UserRound, title: "CREATOR PROFILES", desc: "Every video connects to your BaddieLink profile — socials, store, and bookings one tap away." },
];

const CLUB_BULLETS = [
  { icon: Music, text: "Videos linked to clubs, parties, and events" },
  { icon: MapPin, text: "Find tonight's spot from the vibe that sold you" },
  { icon: Calendar, text: "Creator and venue cross-promotion" },
];

export default function BaddieVibesLanding() {
  useSeoMeta({
    path: "/baddievibes",
    title: "BaddieVibes – Short Videos, Reels & Creator Community",
    description: "Join BaddieVibes to discover trending short videos, share your reels, connect with creators, and build your community with BaddieLink.",
  });

  return <div className="bv-landing">
    {/* NAV */}
    <nav className="bv-nav">
      <Link to="/baddievibes" className="bv-logo">BADDIE<span className="bv-logo-accent">VIBES</span><span className="bv-logo-tv">.TV</span></Link>
      <div className="bv-nav-links">
        <a href="#trending">TRENDING</a>
        <a href="#create">CREATE</a>
        <a href="#clubs">CLUBS</a>
        <Link to="/vibes">WATCH</Link>
      </div>
      <Link to="/register" className="bv-nav-cta">JOIN FREE</Link>
    </nav>

    {/* HERO */}
    <section className="bv-hero">
      <div className="bv-hero-bg" />
      <div className="bv-hero-content">
        <div className="bv-hero-copy">
          <p className="bv-kicker">BADDIEVIBES.TV</p>
          <h1 className="bv-h1">YOUR VIBE. YOUR VIDEOS. <span className="bv-gradient-text">YOUR WORLD.</span></h1>
          <p className="bv-hero-sub">Create. Watch. Share. Discover. Your new home for short-form videos, creators, trends, and unforgettable vibes.</p>
          <div className="bv-hero-actions">
            <Link to="/register" className="bv-btn-primary">JOIN BADDIEVIBE</Link>
            <Link to="/vibes" className="bv-btn-ghost">EXPLORE VIBES</Link>
          </div>
          <p className="bv-hero-note">✦ First 1,000 members get a 30-day Premium free trial.</p>
        </div>
        <div className="bv-hero-phone">
          <div className="bv-phone-frame">
            <div className="bv-phone-screen">
              {PHONE_FEED.map((card, i) => (
                <div key={i} className="bv-phone-card">
                  <Image src={card.img} alt="" className="bv-phone-card-img" fittingType="fill" />
                  <div className="bv-phone-card-scrim" />
                  <div className="bv-phone-card-caption">
                    <p className="bv-phone-card-handle">@baddievibes</p>
                    <p className="bv-phone-card-text">{card.caption}</p>
                  </div>
                  <div className="bv-phone-card-rail">
                    <div className="bv-phone-rail-avatar" />
                    <Heart className="bv-phone-rail-icon" />
                    <MessageCircle className="bv-phone-rail-icon" />
                    <Share2 className="bv-phone-rail-icon" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* TRENDING VIBES */}
    <section id="trending" className="bv-section">
      <div className="bv-section-head">
        <p className="bv-kicker">TRENDING NOW</p>
        <h2 className="bv-h2">VIBES WORTH <span className="bv-gradient-text">WATCHING</span></h2>
      </div>
      <div className="bv-trending-grid">
        {TRENDING.map((vibe, i) => (
          <div key={i} className="bv-trending-card">
            <div className="bv-trending-media">
              <Image src={vibe.img} alt="" className="bv-trending-img" fittingType="fill" />
              <div className="bv-trending-overlay" />
              <div className="bv-trending-play"><Play className="h-6 w-6 fill-current" /></div>
              <span className="bv-trending-chip">{vibe.cat}</span>
            </div>
            <div className="bv-trending-body">
              <p className="bv-trending-handle">@baddievibes</p>
              <p className="bv-trending-caption">{vibe.caption}</p>
              <div className="bv-trending-stats">
                <span><Heart className="h-4 w-4" /> {vibe.likes}</span>
                <span><MessageCircle className="h-4 w-4" /> {vibe.comments}</span>
                <span><Share2 className="h-4 w-4" /> Share</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* CREATE YOUR VIBE */}
    <section id="create" className="bv-section bv-section-dark">
      <div className="bv-section-head">
        <p className="bv-kicker">HOW IT WORKS</p>
        <h2 className="bv-h2">CREATE YOUR <span className="bv-gradient-text">VIBE</span></h2>
      </div>
      <div className="bv-features-grid">
        {FEATURES.map((feat, i) => (
          <div key={i} className="bv-feature-card">
            <div className="bv-feature-icon"><feat.icon className="h-7 w-7" /></div>
            <h3 className="bv-feature-title">{feat.title}</h3>
            <p className="bv-feature-desc">{feat.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* DISCOVER BADDIECLUBS */}
    <section id="clubs" className="bv-section">
      <div className="bv-clubs-card">
        <div className="bv-clubs-copy">
          <p className="bv-kicker">BEYOND THE FEED</p>
          <h2 className="bv-h2">DISCOVER <span className="bv-gradient-text">BADDIECLUBS</span></h2>
          <p className="bv-clubs-text">Videos connect to local clubs, DJs, events, and nightlife. See it in a video, find it in your city.</p>
          <ul className="bv-clubs-bullets">
            {CLUB_BULLETS.map((b, i) => (
              <li key={i}><b.icon className="h-5 w-5" /> <span>{b.text}</span></li>
            ))}
          </ul>
          <a href="https://baddie.club" target="_blank" rel="noreferrer" className="bv-btn-primary">EXPLORE BADDIECLUBS <ArrowRight className="h-4 w-4" /></a>
        </div>
        <div className="bv-clubs-emoji">🍸</div>
      </div>
    </section>

    {/* ONE PROFILE */}
    <section className="bv-section bv-section-dark">
      <div className="bv-section-head">
        <p className="bv-kicker">THE ECOSYSTEM</p>
        <h2 className="bv-h2">ONE PROFILE. <span className="bv-gradient-text">YOUR ENTIRE WORLD.</span></h2>
      </div>
      <div className="bv-profile-grid">
        <div className="bv-profile-item"><Nfc className="h-6 w-6" /><span>NFC tap card</span></div>
        <div className="bv-profile-item"><Share2 className="h-6 w-6" /><span>Share via link</span></div>
        <div className="bv-profile-item"><QrCode className="h-6 w-6" /><span>QR code</span></div>
        <div className="bv-profile-item"><Music className="h-6 w-6" /><span>Socials & store</span></div>
        <div className="bv-profile-item"><Calendar className="h-6 w-6" /><span>Bookings</span></div>
        <div className="bv-profile-item"><UserRound className="h-6 w-6" /><span>One login</span></div>
      </div>
      <p className="bv-profile-text">Your BaddieVibe videos live on your BaddieLink profile next to socials, store, bookings, and your NFC tap card — one profile, one login across the entire ecosystem.</p>
      <div className="bv-section-cta"><Link to="/register" className="bv-btn-primary">CREATE YOUR PROFILE</Link></div>
    </section>

    {/* PROMO BLOCK */}
    <section className="bv-promo">
      <p className="bv-kicker">OCTOBER SPECIAL</p>
      <h2 className="bv-promo-h2">FIRST 1,000 BADDIES — <span className="bv-gold-text">30 DAYS PREMIUM FREE</span></h2>
      <p className="bv-promo-sub">Post your videos. Build your following. Show the world your vibe.</p>
      <Link to="/register" className="bv-btn-primary bv-btn-large">CLAIM YOUR SPOT</Link>
      <p className="bv-promo-fine">Limited launch promotion · 30-day Premium free trial for new eligible members · Cancel anytime</p>
    </section>

    {/* FOOTER */}
    <footer className="bv-footer">
      <div className="bv-footer-brand">
        <p className="bv-logo">BADDIE<span className="bv-logo-accent">VIBES</span><span className="bv-logo-tv">.TV</span></p>
        <p className="bv-footer-tag">Short videos. Reels. Creators. Part of the BaddieLink ecosystem.</p>
      </div>
      <nav className="bv-footer-links">
        <a href="https://baddielink.me" target="_blank" rel="noreferrer">BaddieLink.me</a>
        <a href="https://baddie.club" target="_blank" rel="noreferrer">BaddieClubs</a>
        <Link to="/vibes">Watch Vibes</Link>
        <Link to="/register">Join Free</Link>
      </nav>
    </footer>
  </div>;
}