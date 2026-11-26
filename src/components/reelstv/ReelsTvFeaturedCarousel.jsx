import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Crown } from "lucide-react";
import ReelsTvCreatorCard from "@/components/reelstv/ReelsTvCreatorCard";

const CREATOR_DIRECTORY = "/reels-tv/places";

// Featured creator profiles in a swipeable row. Renders nothing at all when the
// team has made no picks yet, so the page never shows an empty shell here.
export default function ReelsTvFeaturedCarousel({ creators = [] }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync, creators.length]);

  if (!creators.length) return null;

  const nudge = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 240), behavior: "smooth" });
  };

  return (
    <section className="rtv-section rtv-carousel" aria-labelledby="rtv-featured-carousel">
      <div className="rtv-section-head">
        <div className="rtv-section-heading">
          <h2 className="rtv-section-title" id="rtv-featured-carousel">
            <Crown size={17} aria-hidden="true" />
            Featured Baddies
          </h2>
          <p className="rtv-section-sub">Picked by the BaddieReels team from creators who chose to be discoverable.</p>
        </div>
        <div className="rtv-carousel-tools">
          <button
            type="button"
            className="rtv-carousel-btn"
            onClick={() => nudge(-1)}
            disabled={edges.start}
            aria-label="Scroll featured Baddies left"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rtv-carousel-btn"
            onClick={() => nudge(1)}
            disabled={edges.end}
            aria-label="Scroll featured Baddies right"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <Link to={CREATOR_DIRECTORY} className="rtv-section-link">
            View All <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        className="rtv-carousel-track"
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Featured Baddie profiles"
      >
        {creators.map((creator) => (
          <div className="rtv-carousel-item" key={creator.profile_id || creator.username}>
            <ReelsTvCreatorCard creator={creator} gold />
          </div>
        ))}
      </div>
    </section>
  );
}