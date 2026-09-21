import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import {
  Zap, QrCode, Smartphone, Diamond, Link as LinkIcon,
  Users, BarChart3, Palette, Image as ImageIcon, ShoppingBag, Sparkles
} from "lucide-react";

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
        <nav className="bc-home-menu">
          <a href="#how">How It Works</a>
          <a href="#cards">Cards</a>
          <a href="#pricing">Pricing</a>
          {demo && <Link to={`/${demo.username}`}>Examples</Link>}
          <a href="#faq">FAQ</a>
        </nav>
        <Link to="/order" className="bc-home-cta">Get Your Card</Link>
      </header>

      <main>
        {/* HERO */}
        <section className="bc-hero">
          <div className="bc-hero-copy">
            <div className="bc-hero-eyebrow">TAP • CONNECT • BE SEEN</div>
            <h1 className="bc-hero-h1">MORE THAN A CARD.<br /><span>IT'S YOU.</span></h1>
            <p className="bc-hero-sub">One tap. All your links. A baddie page that shows the real you.</p>
            <div className="bc-hero-actions">
              <Link to="/order" className="bc-btn-primary">Get Your Card →</Link>
              {demo && <Link to={`/${demo.username}`} className="bc-btn-outline">See Examples</Link>}
            </div>
            <div className="bc-hero-feats">
              <div className="bc-hero-feat"><Zap size={20} /> <span>NFC Enabled</span></div>
              <div className="bc-hero-feat"><QrCode size={20} /> <span>QR Ready</span></div>
              <div className="bc-hero-feat"><Smartphone size={20} /> <span>Works on Any Phone</span></div>
            </div>
          </div>
          <div className="bc-hero-visual">
            <Image
              src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/dcecc9b06_generated_image.png"
              alt="A baddie holding her Baddie card"
              fittingType="fill"
              className="bc-hero-photo"
            />
            <div className="bc-hero-phone">
              <div className="bc-hero-screen">
                <div className="bc-hero-avatar">J</div>
                <div className="bc-hero-name">jasmine <span className="bc-hero-verify">✓</span></div>
                <div className="bc-hero-handle">@jasmine</div>
                <div className="bc-hero-links">
                  <div>Instagram</div>
                  <div>TikTok</div>
                  <div>OnlyFans</div>
                  <div>Cash App</div>
                  <div>Spotify</div>
                </div>
              </div>
            </div>
            <div className="bc-hero-script">Your Links.<br />Your Rules.</div>
          </div>
        </section>

        {/* FEATURE HIGHLIGHTS */}
        <section className="bc-highlights">
          <div className="bc-hl">
            <Diamond className="bc-hl-icon" size={28} />
            <h3>STAND OUT</h3>
            <p>Make a lasting impression</p>
          </div>
          <div className="bc-hl">
            <LinkIcon className="bc-hl-icon" size={28} />
            <h3>ALL YOUR LINKS</h3>
            <p>Socials, content, shop & more</p>
          </div>
          <div className="bc-hl">
            <Users className="bc-hl-icon" size={28} />
            <h3>GROW YOUR AUDIENCE</h3>
            <p>Turn interactions into followers</p>
          </div>
          <div className="bc-hl">
            <BarChart3 className="bc-hl-icon" size={28} />
            <h3>FOR CREATORS</h3>
            <p>Models, influencers, brands & more</p>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="bc-how" id="how">
          <div className="bc-how-head">
            <div className="bc-section-eyebrow">HOW IT WORKS</div>
            <h2 className="bc-section-h2">SIMPLE. FAST. <span>BADDIE.</span></h2>
          </div>
          <div className="bc-how-grid">
            <div className="bc-how-step">
              <div className="bc-how-num">1</div>
              <h3>Get Your Card</h3>
              <p>Order an NFC + QR card that links to your personal baddie page.</p>
            </div>
            <div className="bc-how-step">
              <div className="bc-how-num">2</div>
              <h3>Create Your Page</h3>
              <p>Add your links, photos, socials, and style it your way.</p>
            </div>
            <div className="bc-how-step">
              <div className="bc-how-num">3</div>
              <h3>Tap & Connect</h3>
              <p>Share it anywhere — one tap opens your whole world.</p>
            </div>
          </div>
          <Image
            src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/271e5d574_generated_image.png"
            alt="Baddie cards"
            fittingType="fit"
            className="bc-how-cards"
          />
        </section>

        {/* VIBE */}
        <section className="bc-vibe">
          <div className="bc-vibe-copy">
            <h2 className="bc-section-h2">IT'S MORE THAN A LINK.<br /><span>IT'S A WHOLE VIBE.</span></h2>
            <p>Your Baddie Page is a personalized, mobile-friendly page that brings your whole world together in one tap.</p>
          </div>
          <div className="bc-vibe-grid">
            <div className="bc-vibe-card"><Palette className="bc-vibe-icon" size={26} /><span>Customizable Themes</span></div>
            <div className="bc-vibe-card"><ImageIcon className="bc-vibe-icon" size={26} /><span>Add Photos & Videos</span></div>
            <div className="bc-vibe-card"><ShoppingBag className="bc-vibe-icon" size={26} /><span>Link Your Store</span></div>
            <div className="bc-vibe-card"><Sparkles className="bc-vibe-icon" size={26} /><span>Built for You</span></div>
          </div>
          <div className="bc-vibe-phone">
            <div className="bc-vibe-screen">
              <div className="bc-vibe-grid-photo">
                <div /><div /><div /><div />
              </div>
              <div className="bc-vibe-links">
                <div>Instagram</div>
                <div>TikTok</div>
                <div>Shop</div>
                <div>Book Me</div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bc-final">
          <div className="bc-final-card">
            <img src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/c9b064e82_baddiecard.png" alt="" className="bc-final-card-logo" />
          </div>
          <div className="bc-final-copy">
            <h2>READY TO BE SEEN?</h2>
            <p>Get your Baddie Card and build a page that's unmistakably you.</p>
            <Link to="/order" className="bc-btn-primary bc-btn-lg">Get Your Baddie Card →</Link>
          </div>
          <div className="bc-social-proof">
            <div className="bc-social-label">AS SEEN ON</div>
            <div className="bc-social-icons">
              <span>TikTok</span><span>Instagram</span><span>YouTube</span><span>OnlyFans</span><span>Snapchat</span><span>X</span><span>Pinterest</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="bc-foot">
        <div className="bc-foot-top">
          <Image
            src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png"
            alt="Baddie.Cards"
            fittingType="fit"
            className="bc-foot-logo"
          />
          <nav className="bc-foot-links">
            <a href="#how">How It Works</a>
            <a href="#cards">Cards</a>
            <a href="#pricing">Pricing</a>
            {demo && <Link to={`/${demo.username}`}>Examples</Link>}
            <a href="#faq">FAQ</a>
            <Link to="/dashboard">Dashboard</Link>
          </nav>
        </div>
        <div className="bc-foot-bottom">Tap • Connect • Be Seen</div>
      </footer>
    </div>
  );
}