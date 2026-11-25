import React from "react";
import { Link } from "react-router-dom";
import { Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";

const HERO_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";

export default function ReelsTvHero({ signedIn }) {
  return (
    <section className="rtv-hero">
      <div className="rtv-hero-media">
        <Image src={HERO_IMAGE} alt="" className="rtv-hero-img" fittingType="fill" focalPointX={0.72} focalPointY={0.32} />
      </div>
      <div className="rtv-hero-scrim" aria-hidden="true" />
      <div className="rtv-wrap">
        <div className="rtv-hero-body">
          <p className="rtv-hero-kicker">
            <Sparkles size={11} aria-hidden="true" /> BaddieReels.tv
          </p>
          <h1>
            Where all the <span>Baddies</span> at?
          </h1>
          <p className="rtv-hero-tag">Discover. Watch. Follow. Get Discovered.</p>
          <div className="rtv-hero-ctas">
            <Link to="/reels" className="rtv-btn rtv-btn-primary">
              <Play size={16} aria-hidden="true" /> Watch Reels
            </Link>
            <Link to={signedIn ? "/dashboard" : "/register"} className="rtv-btn rtv-btn-ghost">
              Become a Baddie
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}