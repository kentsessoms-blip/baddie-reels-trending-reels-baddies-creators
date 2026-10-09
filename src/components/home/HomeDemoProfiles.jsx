import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Music2, Youtube, Calendar, ShoppingBag, Dumbbell, BadgeCheck, Play, QrCode } from "lucide-react";
import { Image } from "@/components/ui/image";
import "@/components/home/bl-demo-profiles.css";

// Three realistic demo profiles that show what a real BaddieLink page looks
// like: photo, social links, a video tile, a QR code and a distinct theme.
// These are illustrative — not real member profiles — and every CTA sends the
// visitor to registration. Social links point to the real platforms so the
// buttons feel live; the profiles themselves are not stored in the database.

const PROFILES = [
  {
    name: "Maya",
    handle: "maya",
    role: "Model · Miami",
    bio: "Fashion model and content creator. Booking through my BaddieLink.",
    photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80",
    videoPoster: "https://images.unsplash.com/photo-1502665488789-5cef0c3a1c2a?w=600&q=80",
    theme: "neon",
    links: [
      { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
      { Icon: Music2, label: "TikTok", href: "https://tiktok.com" },
      { Icon: Calendar, label: "Book a shoot", href: "https://calendly.com" },
    ],
  },
  {
    name: "Aaliyah",
    handle: "aaliyah",
    role: "Singer · Songwriter",
    bio: "New single 'Midnight' out now. Stream it wherever you listen.",
    photo: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=400&q=80",
    videoPoster: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80",
    theme: "luxury",
    links: [
      { Icon: Music2, label: "Spotify", href: "https://spotify.com" },
      { Icon: Youtube, label: "YouTube", href: "https://youtube.com" },
      { Icon: ShoppingBag, label: "Merch", href: "https://shop.example.com" },
    ],
  },
  {
    name: "Jordan",
    handle: "jordanfit",
    role: "Trainer · Online Coach",
    bio: "Helping you get strong at home. Programs, tips and live sessions.",
    photo: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80",
    videoPoster: "https://images.unsplash.com/photo-1517836357463-d4d1e2b1e2c2?w=600&q=80",
    theme: "minimal",
    links: [
      { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
      { Icon: Youtube, label: "Workouts", href: "https://youtube.com" },
      { Icon: Dumbbell, label: "Programs", href: "https://example.com" },
    ],
  },
];

function DemoCard({ p, index }) {
  return (
    <article className={`bl-demo-card bl-demo-${p.theme}`} style={{ animationDelay: `${index * 0.12}s` }}>
      <div className="bl-demo-screen">
        <div className="bl-demo-banner" />
        <div className="bl-demo-avatar">
          <Image src={p.photo} alt={`${p.name} profile photo`} fittingType="fill" quality={80} className="bl-demo-avatar-img" />
        </div>
        <div className="bl-demo-id">
          <h3 className="bl-demo-name">{p.name} <BadgeCheck className="bl-demo-verified" aria-label="Verified" /></h3>
          <p className="bl-demo-handle">@{p.handle}</p>
          <p className="bl-demo-role">{p.role}</p>
        </div>
        <p className="bl-demo-bio">{p.bio}</p>
        <ul className="bl-demo-links">
          {p.links.map(({ Icon, label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="bl-demo-link">
                <Icon className="bl-demo-link-icon" aria-hidden="true" />
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="bl-demo-video">
          <Image src={p.videoPoster} alt={`${p.name} featured video`} fittingType="fill" quality={75} className="bl-demo-video-img" />
          <span className="bl-demo-play"><Play aria-hidden="true" /></span>
          <span className="bl-demo-video-label">Watch</span>
        </div>
        <div className="bl-demo-qr-row">
          <img
            className="bl-demo-qr"
            src={`https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=0&data=https://baddielink.me/${p.handle}`}
            alt={`QR code for baddielink.me/${p.handle}`}
            width="64"
            height="64"
            loading="lazy"
          />
          <div className="bl-demo-qr-text">
            <QrCode className="bl-demo-qr-icon" aria-hidden="true" />
            <span>Scan to view</span>
            <strong>baddielink.me/{p.handle}</strong>
          </div>
        </div>
      </div>
      <Link to="/register" className="bl-demo-cta">Create your own</Link>
    </article>
  );
}

export default function HomeDemoProfiles() {
  return (
    <section id="demos" className="bl-demo-section">
      <div className="bl-demo-header">
        <p className="bl-demo-kicker">Live examples</p>
        <h2 className="bl-demo-title">See what your page could look like.</h2>
        <p className="bl-demo-sub">Three demo profiles with real links, video and QR codes. Yours can look like this in minutes.</p>
      </div>
      <div className="bl-demo-grid">
        {PROFILES.map((p, i) => <DemoCard key={p.handle} p={p} index={i} />)}
      </div>
      <p className="bl-demo-note">Illustrative demo profiles — not real members.</p>
    </section>
  );
}