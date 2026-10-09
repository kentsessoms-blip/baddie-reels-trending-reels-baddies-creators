import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Image } from "@/components/ui/image";
import { Menu, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import "@/pages/baddietap-redesign.css";

const heroImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/07fb494d5_generated_2b374f89.jpg";
const cardShowcaseImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e1e504bcb_generated_7b5286dd.jpg";
const finalCtaImage = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/249a1b4cc_generated_8ae8ba5b.jpg";

const NAV_LINKS = [["Features", "/features"], ["Pricing", "/#pricing"], ["How it works", "/how-it-works"], ["Shop", "/tap"]];

const FOOTER_GROUPS = [
  { title: "BaddieLink", links: [["Create profile", "/register"], ["Features", "/features"], ["How it works", "/how-it-works"], ["Pricing", "/pricing"], ["Link in bio", "/link-in-bio"], ["Digital profile", "/digital-profile"], ["Log in", "/login"]] },
  { title: "Link in Bio", links: [["Free link in bio", "/link-in-bio"], ["Instagram link in bio", "/instagram-link-in-bio"], ["TikTok link in bio", "/tiktok-link-in-bio"], ["Creator link in bio", "/creator-link-in-bio"], ["Linktree alternative", "/linktree-alternative"], ["Beacons alternative", "/beacons-alternative"]] },
  { title: "Shop", links: [["Cards & keychains", "/tap"], ["Activate my card", "/register-card"], ["Phone sticker", "/#tap-offer"]] },
  { title: "Explore", links: [["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["California", "/california"], ["Vegas", "/vegas"], ["HBCU Baddies", "/hbcu-baddies"]] },
  { title: "Support", links: [["Help center", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]] },
];

const I = {
  nfc: <path d="M6 8a8 8 0 0 1 0 8M10 5a12 12 0 0 1 0 14M14 2a16 16 0 0 1 0 20" />,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v7M14 20h3" /></>,
  link: <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />,
  analytics: <path d="M3 3v18h18M7 15v3M12 10v8M17 6v12" />,
  gem: <path d="M6 3h12l4 6-10 12L2 9z" />,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  heart: <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6M17 5a3.5 3.5 0 0 1 0 7M22 20c0-3-2-5-4-5.5" /></>,
};

const Svg = ({ children, className }) => <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;

const features = [
  { icon: I.nfc, title: "Tap to Share", text: "Tap your BaddieCard to any phone — your profile opens instantly. No app needed." },
  { icon: I.qr, title: "QR Backup", text: "Every card includes a QR code so anyone can scan and connect, no NFC required." },
  { icon: I.link, title: "One Link", text: "All your socials, content, music, and business in one shareable Baddie Profile." },
  { icon: I.analytics, title: "Analytics", text: "Track taps, clicks, profile views, and top links in real time." },
];

const products = [
  { icon: I.nfc, name: "Classic NFC Card", price: "$29", desc: "Sleek black NFC card with your Baddie Profile. Tap any phone to share." },
  { icon: I.gem, name: "Diamond NFC Card", price: "$49", desc: "Premium metallic finish with diamond-cut edges. Stand out at every tap." },
  { icon: I.qr, name: "QR Card", price: "$19", desc: "No NFC? No problem. QR-coded card that links straight to your Baddie Profile." },
];

const stats = [
  { icon: I.heart, big: "YOU", small: "YOUR BRAND" },
  { icon: I.users, big: "REAL", small: "CONNECTIONS" },
  { icon: I.analytics, big: "MORE", small: "OPPORTUNITIES" },
];

const stripItems = [
  { icon: I.phone, strong: "NFC", label: "Built-in" },
  { icon: I.qr, strong: "QR", label: "Backup" },
  { icon: I.link, strong: "One", label: "Link" },
  { icon: I.analytics, strong: "Live", label: "Analytics" },
  { icon: I.gem, strong: "Verified", label: "Badges" },
];

export default function BaddieTap() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { base44.analytics.track({ eventName: "baddietap_page_viewed" }); }, []);
  const [accountLabel, accountTo] = isAuthenticated ? ["My account", "/dashboard"] : ["Log in", "/login"];

  return (
    <div className="bt2-page">
      {/* Nav */}
      <header className="bt2-nav">
        <Link to="/" className="bt2-wm"><i>b</i><span>Baddie<em>Link</em></span></Link>
        <nav className="bt2-nl" aria-label="Main">
          {NAV_LINKS.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>
        <div className="bt2-na">
          <Link to={accountTo} className="bt2-lg">{accountLabel}</Link>
          {!isAuthenticated && <Link to="/register" className="bt2-pill">Start Free</Link>}
          <button type="button" className="bt2-menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
      {menuOpen && (
        <nav className="bt2-mobile-sheet" aria-label="Mobile">
          {NAV_LINKS.map(([label, to]) => <Link key={label} to={to} onClick={() => setMenuOpen(false)}>{label}</Link>)}
          <Link to={accountTo} onClick={() => setMenuOpen(false)}>{accountLabel}</Link>
        </nav>
      )}

      {/* Hero */}
      <section className="bt2-hero" id="top">
        <div className="bt2-fi">
          <p className="bt2-wmk">BaddieTap<sup>™</sup></p>
          <p className="bt2-kick">SHARE. CONNECT. FOLLOW. LEVEL UP.</p>
          <p className="bt2-cp">Come Tap That Baddie<strong>One tap. One link. One vibe.</strong></p>
          <h1 className="bt2-h1">Tap. <span>Connect.</span> Done.</h1>
          <p className="bt2-lead">Tap your BaddieCard to any phone and share your whole world — socials, content, business, and contact, all in one link.</p>
          <div className="bt2-acts">
            <Link to="/register" className="bt2-pill bt2-lgp">Get Your BaddieCard</Link>
            <Link to="/pricing" className="bt2-out bt2-lgp">See pricing</Link>
          </div>
          <p className="bt2-noapp">No app required. Just tap and connect.</p>
        </div>
        <div className="bt2-hv bt2-fi bt2-d2">
          <Image src={heroImage} alt="Tap your BaddieCard to share your profile" fittingType="fill" focalPointX={0.5} focalPointY={0.4} />
          <span className="bt2-hl">TAP · SHARE · CONNECT</span>
        </div>
      </section>

      {/* Strip */}
      <div className="bt2-strip bt2-fi bt2-d3">
        {stripItems.map(({ icon, strong, label }) => (
          <span key={strong} className="bt2-strip-item">
            <Svg>{icon}</Svg>
            <span className="bt2-strip-text"><strong>{strong}</strong> {label}</span>
          </span>
        ))}
      </div>

      {/* Features */}
      <section className="bt2-sec" id="features">
        <div className="bt2-st">
          <h2 className="bt2-h2">Why <span>BaddieTap</span></h2>
          <p>Everything you need to connect, in one tap.</p>
        </div>
        <div className="bt2-fg">
          {features.map(({ icon, title, text }) => (
            <article key={title}>
              <Svg>{icon}</Svg>
              <h3 className="bt2-h3">{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Creator */}
      <section className="bt2-sec bt2-cr">
        <div>
          <p className="bt2-kick">YOUR BADDIE PROFILE</p>
          <h2 className="bt2-h2">Your Whole <span>Vibe</span>, One Tap Away</h2>
          <p className="bt2-url">baddie.id/yourname</p>
          <p>Build a Baddie Profile that lives behind your BaddieCard. Drop in your Instagram, TikTok, Snapchat, Pinterest, music, store, and contact — then share it all with a single tap.</p>
          <Link to="/register" className="bt2-pill bt2-lgp">Create Your Baddie Profile</Link>
        </div>
        <div className="bt2-ph">
          <div className="bt2-sp" />
          <div className="bt2-av">B</div>
          <h3 className="bt2-h3">@yourname <span className="bt2-db"><Svg>{I.gem}</Svg></span></h3>
          <p className="bt2-vc">VERIFIED BADDIE</p>
          <p className="bt2-bio">Your beauty. Your business. Your world.</p>
          <div className="bt2-pl">
            <span>📸 Instagram</span>
            <span>🎵 TikTok</span>
            <span>👻 Snapchat</span>
            <span>🛍️ Store</span>
            <span>🔗 Website</span>
            <span>💬 Contact</span>
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="bt2-sec" id="cards">
        <div className="bt2-st">
          <h2 className="bt2-h2">Choose Your <span>Card</span></h2>
          <p>Physical NFC cards that link straight to your Baddie Profile.</p>
        </div>
        <div className="bt2-cards">
          <div className="bt2-showimg">
            <Image src={cardShowcaseImage} alt="Row of BaddieCard NFC and QR cards" fittingType="fill" />
          </div>
          <div className="bt2-pg">
            {products.map(({ icon, name, price, desc }) => (
              <article key={name}>
                <Svg>{icon}</Svg>
                <h3 className="bt2-h3">{name}</h3>
                <p>{desc}</p>
                <div className="bt2-pr">{price}</div>
                <Link to="/order" className="bt2-pill">Order Now</Link>
              </article>
            ))}
          </div>
        </div>
        <div className="bt2-pa">
          <Link to="/pricing" className="bt2-out bt2-lgp">Compare plans</Link>
          <Link to="/register" className="bt2-pill bt2-lgp">Create Free Profile</Link>
        </div>
      </section>

      {/* Community */}
      <section className="bt2-sec bt2-com">
        <div>
          <h2 className="bt2-h2">PRETTY PEOPLE MAKE<br /><span>POWERFUL CONNECTIONS</span></h2>
          <p>Your next customer, collaborator, follower, or friend should be one tap away.</p>
        </div>
        <div className="bt2-cs">
          {stats.map(({ icon, big, small }) => (
            <span key={big}>
              <Svg>{icon}</Svg>
              <b>{big}</b>
              <small>{small}</small>
            </span>
          ))}
        </div>
        <Link to="/register" className="bt2-pill bt2-lgp">Create Free Profile</Link>
      </section>

      {/* Final CTA */}
      <section className="bt2-fin">
        <div>
          <p className="bt2-kick">READY TO TAP IN?</p>
          <h2 className="bt2-h2">Get Your <span>BaddieCard</span> Today</h2>
          <div className="bt2-row">
            <Link to="/register" className="bt2-pill bt2-lgp">Create Free Profile</Link>
            <Link to="/order" className="bt2-out bt2-lgp">Order a Card</Link>
          </div>
          <strong>Come Tap That Baddie.</strong>
          <p>BADDIETAP · SHARE · CONNECT · FOLLOW</p>
        </div>
        <div className="bt2-cimg">
          <Image src={finalCtaImage} alt="Creator holding phone with her profile" fittingType="fill" focalPointX={0.5} focalPointY={0.35} />
        </div>
      </section>

      {/* Footer */}
      <footer className="bt2-ft">
        <div>
          <Link to="/" className="bt2-wm"><i>b</i><span>Baddie<em>Link</em></span></Link>
          <p>Your Link. Your Look. Your World. One profile for everything you do.</p>
        </div>
        <div className="bt2-fgrid">
          {FOOTER_GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h4>{g.title}</h4>
              {g.links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
            </nav>
          ))}
        </div>
        <p className="bt2-cpy">© {new Date().getFullYear()} BaddieLink. One link. One profile. Every way to connect.</p>
      </footer>
    </div>
  );
}