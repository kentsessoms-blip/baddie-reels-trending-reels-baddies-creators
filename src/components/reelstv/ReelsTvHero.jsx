import React from "react";
import { Link } from "react-router-dom";
import { Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";

// Hero portrait supplied by the site owner.
const HERO_PORTRAIT =
  "https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/9b92830577576f5076b4dafd5968607e_baddiereels-hero-baddies.jpg";

export default function ReelsTvHero({ signedIn, onWatch }) {
  return (
    <section className="rtv-hero">
      <div className="rtv-wrap">
        <div className="rtv-hero-grid">
          <div className="rtv-hero-copy">
            <p className="rtv-hero-kicker">
              <Sparkles size={11} aria-hidden="true" /> Short reels from women creators
            </p>
            <h1>
              Where all the <span>baddies</span> at?
            </h1>
            <p className="rtv-hero-tag">
              Discover. Watch. Follow. Get discovered — every woman, every background.
            </p>
            <div className="rtv-hero-ctas">
              {onWatch ? (
                <button type="button" onClick={onWatch} className="rtv-btn rtv-btn-primary">
                  <Play size={15} aria-hidden="true" /> Watch Reels
                </button>
              ) : (
                <Link to="/reels" className="rtv-btn rtv-btn-primary">
                  <Play size={15} aria-hidden="true" /> Watch Reels
                </Link>
              )}
              <Link to={signedIn ? "/dashboard" : "/register"} className="rtv-btn rtv-btn-ghost">
                Become a Baddie
              </Link>
            </div>
          </div>

          <figure className="rtv-hero-portrait">
            <Image
              src={HERO_PORTRAIT}
              alt="Women creators featured on BaddieReels.tv"
              fittingType="fill"
              focalPointX={0.5}
              focalPointY={0.4}
            />
          </figure>
        </div>
      </div>
    </section>
  );
}