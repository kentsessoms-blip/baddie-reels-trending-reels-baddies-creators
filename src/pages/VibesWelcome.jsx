import React from "react";
import { Link } from "react-router-dom";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import VibesWelcomeHero from "@/components/vibes/welcome/VibesWelcomeHero";
import VibesWelcomePreviewStrip from "@/components/vibes/welcome/VibesWelcomePreviewStrip";
import VibesTrendingToday from "@/components/vibes/welcome/VibesTrendingToday";
import VibesSuggestedPeople from "@/components/vibes/welcome/VibesSuggestedPeople";
import VibesWelcomeSteps from "@/components/vibes/welcome/VibesWelcomeSteps";
import VibesInterestPicker from "@/components/vibes/welcome/VibesInterestPicker";
import VibesWelcomeFinalCta from "@/components/vibes/welcome/VibesWelcomeFinalCta";
import VibesBrandVideo from "@/components/vibes/welcome/VibesBrandVideo";
import MobileNav from "@/components/nav/MobileNav";
import BaddieBrand from "@/components/brand/BaddieBrand";
import VibesCreateLink from "@/components/vibes/welcome/VibesCreateLink";
import "@/components/vibes/welcome/vibes-welcome.css";

const CATEGORIES = [
  { key: "lifestyle", label: "Lifestyle" },
  { key: "business", label: "Business" },
  { key: "beauty", label: "Beauty" },
];

const VIDEO_SRC = "https://base44.app/api/apps/6a55b9e7ca2863b45c4f7bdf/files/mp/public/6a55b9e7ca2863b45c4f7bdf/adf228aee_baddievibes-brand-intro.mp4";
const POSTER_SRC = "https://base44.app/api/apps/6a55b9e7ca2863b45c4f7bdf/files/mp/public/6a55b9e7ca2863b45c4f7bdf/b06a93b3c_baddievibes-brand-intro-poster.jpg";

export default function VibesWelcome() {
  useSeoMeta({ title: "Baddie Reels — Your Vibe. Your Videos. Your World.", description: "Watch short videos. Share your moments. Find your vibe on Baddie Reels." });
  return (
    <main className="vw-page">
      <nav className="vw-nav">
        <BaddieBrand to="/vibes/welcome" suffix="Vibes" size="sm" />
        <div className="vw-nav-actions">
          <Link to="/vibes" className="vw-nav-link">Watch</Link>
          <VibesCreateLink className="vw-nav-cta" label="Create" />
          <MobileNav />
        </div>
      </nav>
      <VibesWelcomeHero />
      <section className="vw-categories">
        <h2>Explore categories</h2>
        <div className="vw-cat-chips">
          {CATEGORIES.map((cat) => <Link key={cat.key} to={`/vibes?theme=${cat.key}`} className="vw-cat-chip">{cat.label}</Link>)}
        </div>
      </section>
      <VibesTrendingToday />
      <VibesSuggestedPeople />
      <VibesInterestPicker />
      <VibesWelcomePreviewStrip />
      <div className="vw-brand-video-secondary">
        <span className="vw-brand-video-label">Brand intro</span>
        <VibesBrandVideo src={VIDEO_SRC} poster={POSTER_SRC} />
      </div>
      <VibesWelcomeSteps />
      <VibesWelcomeFinalCta />
      <footer className="vw-footer">
        <BaddieBrand to="/vibes/welcome" suffix="Vibes" size="sm" />
        <div className="vw-footer-links">
          <Link to="/terms-of-use">Terms of Use</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/help">Help</Link>
        </div>
        <p>© {new Date().getFullYear()} Baddie Reels</p>
      </footer>
    </main>
  );
}