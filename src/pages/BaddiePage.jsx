import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Link2, Palette, QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import BaddiePagePreview from "@/components/baddiepage/BaddiePagePreview";
import "@/components/baddiepage/baddiepage.css";

const features = [
  { icon: Link2, title: "Everything, together.", text: "Your socials, videos, shop and contact links. Give every part of your world a place to land." },
  { icon: Palette, title: "Make it unmistakably you.", text: "Choose your photos, colors and theme. Your page should feel like you, not everybody else." },
  { icon: QrCode, title: "Made to go everywhere.", text: "Put your link in your bio or share your profile by QR. One page, online and in real life." },
];

export default function BaddiePage() {
  const { isAuthenticated } = useAuth();
  const destination = isAuthenticated ? "/dashboard" : "/register";
  const action = isAuthenticated ? "Open my dashboard" : "Create my free page";
  useSeoMeta({ title: "BaddiePage | Every side of you. One page.", description: "Bring your socials, videos, shop and contact links together on one customizable BaddieLink profile. Create your free page.", canonicalUrl: `${window.location.origin}${window.location.pathname}` });
  return <div className="bp-page">
    <header className="bp-header">
      <Link to="/baddiepage" className="bp-brand" aria-label="BaddiePage home">baddie<span>page</span><sup>BY BADDIELINK</sup></Link>
      <nav aria-label="Account"><Link className="bp-login" to={isAuthenticated ? "/dashboard" : "/login"}>{isAuthenticated ? "My account" : "Log in"}<ArrowUpRight size={16} /></Link><Link className="bp-button bp-nav-cta" to={destination}>{isAuthenticated ? "My dashboard" : "Get my page"}<ArrowRight size={16} /></Link></nav>
    </header>
    <main>
      <section className="bp-hero" aria-labelledby="bp-title">
        <div className="bp-copy"><p className="bp-kicker"><span /> YOUR LINK-IN-BIO, WITH PERSONALITY.</p>
          <h1 id="bp-title">Every side<br />of you.<br /><em>One page.</em></h1>
          <p className="bp-lead">You’re more than a social handle. Bring your links, your content and your business together in a page that’s all you.</p>
          <Link className="bp-button bp-primary" to={destination}>{action}<ArrowUpRight size={20} /></Link>
          <p className="bp-fine">Free to start. Powered by your existing BaddieLink profile.</p>
          <a className="bp-discover" href="#your-page">Meet your new favorite introduction <ArrowRight size={16} /></a>
        </div>
        <BaddiePagePreview />
      </section>
      <section className="bp-features" id="your-page" aria-label="Your page, your way">{features.map(({ icon: Icon, title, text }, index) => <article key={title}><div className="bp-feature-top"><Icon size={24} /><span>0{index + 1}</span></div><h2>{title}</h2><p>{text}</p></article>)}</section>
      <section className="bp-close"><p className="bp-kicker">ONE PROFILE. YOUR WHOLE WORLD.</p><h2>Your next chapter<br />starts with <em>your page.</em></h2><p>Already on BaddieLink? Use the same account and keep the profile you’ve built.</p><Link className="bp-button" to={destination}>{action}<ArrowUpRight size={18} /></Link></section>
    </main>
    <footer className="bp-footer"><span>BaddiePage <small>Powered by BaddieLink</small></span><nav aria-label="Support and legal"><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>
  </div>;
}