import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";

const HERO_ART = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/2de5f4aaa_WhatsAppImage2026-10-15at124321PM.jpeg";

export default function VibesWelcomeHero({ onWatch }) {
  return (
    <section className="vf-welcome" aria-labelledby="vibes-welcome-title">
      <Image
        src={HERO_ART}
        alt="Baddie Reels short video community"
        className="vf-welcome-art"
        fittingType="fit"
      />
      <div className="vf-welcome-shade" />
      <div className="vf-welcome-copy">
        <p className="vf-welcome-kicker">Baddie Reels</p>
        <h1 id="vibes-welcome-title">Short videos. Real vibes.</h1>
        <p>Watch the moments, meet the creators, and find your next vibe.</p>
        <button type="button" className="vf-welcome-cta" onClick={onWatch}>
          <Play aria-hidden="true" /> Watch Vibes
        </button>
      </div>
    </section>
  );
}