import React from "react";
import { Link } from "react-router-dom";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import VibesWelcomeHero from "@/components/vibes/welcome/VibesWelcomeHero";
import VibesWelcomeSteps from "@/components/vibes/welcome/VibesWelcomeSteps";
import VibesWelcomeFinalCta from "@/components/vibes/welcome/VibesWelcomeFinalCta";
import "@/components/vibes/welcome/vibes-welcome.css";

const CATEGORIES = [
  { key: "lifestyle", label: "Lifestyle" },
  { key: "business", label: "Business" },
  { key: "beauty", label: "Beauty" },
];

export default function VibesWelcome() {
  useSeoMeta({ title: "BaddieVibes — Your Vibe. Your Videos. Your World.", description: "Watch short videos. Share your moments. Find your vibe on BaddieVibes." });
  return (
    <main className="vw-page">
      <nav className="vw-nav">
        <Link to="/vibes/welcome" className="vw-wordmark">Baddie<i>Vibes</i></Link>
        <div className="vw-nav-actions">
          <Link to="/vibes" className="vw-nav-link">Watch</Link>
          <Link to="/dashboard" className="vw-nav-cta">Create</Link>
        </div>
      </nav>
      <VibesWelcomeHero />
      <section className="vw-categories">
        <h2>Explore categories</h2>
        <div className="vw-cat-chips">
          {CATEGORIES.map((cat) => <Link key={cat.key} to={`/vibes?theme=${cat.key}`} className="vw-cat-chip">{cat.label}</Link>)}
        </div>
      </section>
      <VibesWelcomeSteps />
      <VibesWelcomeFinalCta />
      <footer className="vw-footer">
        <Link to="/vibes/welcome" className="vw-wordmark">Baddie<i>Vibes</i></Link>
        <div className="vw-footer-links">
          <Link to="/terms-of-use">Terms of Use</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/help">Help</Link>
        </div>
        <p>© {new Date().getFullYear()} BaddieVibes</p>
      </footer>
    </main>
  );
}