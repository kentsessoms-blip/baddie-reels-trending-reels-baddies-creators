import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Zap, QrCode, Smartphone, Diamond, Link2, Users, BarChart3, Crown, ImageIcon, ShoppingBag, Sparkles } from "lucide-react";
import CardGallery from "@/components/CardGallery";

export default function Home() {
  const [demo, setDemo] = useState(null);

  useEffect(() => {
    base44.entities.BaddieProfile.filter({ username: "jasmine" })
      .then((profiles) => profiles[0] && setDemo(profiles[0]))
      .catch(() => {});
  }, []);

  return (
    <div className="bc-home">
      <header className="bc-home-nav">
        <Link to="/" className="bc-home-brand" aria-label="Baddie.Cards home">
          <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="Baddie.Cards" fittingType="fit" className="bc-home-logo" />
        </Link>
        <nav className="bc-home-menu" aria-label="Main navigation">
          <a className="active" href="#top">Home</a><a href="#how">How It Works</a><a href="#cards">Cards</a><a href="#pricing">Pricing</a>
          {demo && <Link to={`/${demo.username}`}>Examples</Link>}<a href="#faq">FAQ</a>
        </nav>
        <Link to="/order" className="bc-home-cta">Get Your Card</Link>
      </header>

      <main id="top">
        <section className="bc-hero">
          <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/8b4a09cac_generated_image.png" alt="Woman holding a Baddie Card beside her digital profile" fittingType="fill" focalPointX={0.65} className="bc-hero-photo" />
          <div className="bc-hero-shade" />
          <div className="bc-hero-copy">
            <p className="bc-hero-eyebrow">TAP • CONNECT • BE SEEN</p>
            <h1 className="bc-hero-h1">MORE THAN<br />A CARD.<br /><span>IT’S YOU.</span></h1>
            <p className="bc-hero-sub">One tap. All your links. A Baddie page that shows the real you.</p>
            <div className="bc-hero-actions">
              <Link to="/order" className="bc-btn-primary">Get Your Card →</Link>
              {demo && <Link to={`/${demo.username}`} className="bc-btn-outline">See Examples</Link>}
            </div>
            <div className="bc-hero-feats">
              <span><Zap size={17} /> NFC Enabled</span><span><QrCode size={17} /> QR Ready</span><span><Smartphone size={17} /> Works on Any Phone</span>
            </div>
          </div>
          <p className="bc-hero-script">Your Links.<br />Your Rules.</p>
        </section>

        <section className="bc-highlights" aria-label="Benefits">
          <article><Diamond size={29} /><h3>STAND OUT</h3><p>Make a lasting impression</p></article>
          <article><Link2 size={29} /><h3>ALL YOUR LINKS</h3><p>Socials, content, shop & more</p></article>
          <article><Users size={29} /><h3>GROW YOUR AUDIENCE</h3><p>Turn interactions into followers</p></article>
          <article><BarChart3 size={29} /><h3>FOR CREATORS</h3><p>Models, influencers, brands & more</p></article>
        </section>

        <section className="bc-how" id="how">
          <div className="bc-how-copy">
            <p className="bc-section-kicker">HOW IT WORKS</p><h2>SIMPLE. FAST. <span>BADDIE.</span></h2>
            <div className="bc-how-grid">
              <article><b>1</b><div><h3>Get Your Card</h3><p>Order an NFC + QR card with your unique link.</p></div></article>
              <article><b>2</b><div><h3>Create Your Page</h3><p>Add your links, photos, customize your style.</p></div></article>
              <article><b>3</b><div><h3>Tap & Connect</h3><p>Share it anywhere. New followers, more opportunities.</p></div></article>
            </div>
          </div>
          <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/271e5d574_generated_image.png" alt="Black and pink Baddie Cards" fittingType="fit" className="bc-how-cards" />
        </section>

        <section className="bc-vibe" id="page">
          <div className="bc-vibe-phone"><div className="bc-mini-phone">
            <div className="bc-mini-avatar">J</div><strong>jasmine <span>✓</span></strong><small>Pretty Girls Connect ♡</small>
            {['Instagram', 'TikTok', 'OnlyFans', 'Snapchat', 'YouTube', 'Shop My Favorites'].map((label) => <div className="bc-mini-link" key={label}>{label}</div>)}
            <em>Baddie.Cards</em>
          </div></div>
          <div className="bc-vibe-content">
            <p className="bc-section-kicker">IT’S MORE THAN A LINK.</p><h2>IT’S A WHOLE <span>VIBE.</span></h2>
            <p className="bc-vibe-lead">Your Baddie Page is a personalized, mobile-friendly page that puts everything about you in one place.</p>
            <div className="bc-vibe-grid">
              <article><Crown size={27} /><h3>Customizable Themes</h3><p>Make it match your style</p></article>
              <article><ImageIcon size={27} /><h3>Add Photos & Videos</h3><p>Show off your vibe</p></article>
              <article><ShoppingBag size={27} /><h3>Link Your Store</h3><p>Sell your content or products</p></article>
              <article><Sparkles size={27} /><h3>Built for You</h3><p>Creators, models, entrepreneurs & more</p></article>
            </div>
          </div>
        </section>

        <CardGallery />

        <section className="bc-final" id="pricing">
          <div><h2>READY TO BE SEEN?</h2><p>Join thousands of baddies who are already connecting, growing, and leveling up.</p></div>
          <Link to="/order" className="bc-btn-primary">Get Your Baddie Card →</Link>
          <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/271e5d574_generated_image.png" alt="Baddie Cards" fittingType="fit" className="bc-final-cards" />
        </section>

        <section className="bc-social-proof"><p>AS SEEN ON</p><div><span>TikTok</span><span>Instagram</span><span>YouTube</span><span>OnlyFans</span><span>Snapchat</span><span>𝕏</span><span>Pinterest</span></div></section>
      </main>

      <footer className="bc-foot" id="faq">
        <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="Baddie.Cards" fittingType="fit" className="bc-foot-logo" />
        <nav><a href="#top">Home</a><a href="#how">How It Works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><Link to="/dashboard">Contact</Link></nav>
        <p>Tap ♡ Connect ♡ Be Seen</p>
      </footer>
    </div>
  );
}