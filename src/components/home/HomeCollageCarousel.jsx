import React, { useRef, useState, useEffect, useCallback } from "react";

/**
 * Scrolling image carousel of the 12 clothed portrait/category panels from
 * the approved BaddieLink collage. The central BaddieLink logo/tagline is
 * rendered as static HTML outside the moving track. Individual panels are
 * extracted via CSS background-position (no generated images, no substituted
 * imagery). These are illustrative categories — NOT real member profiles.
 */
const COLLAGE_URL =
  "https://media.base44.com/images/public/whatsapp/6a55b9e7ca2863b45c4f7bdf/your_agent/6a55b9e7ca2863b45c4f7be0/1812bd50f_whatsapp_image_1091160999984402.jpg";

// 6 columns × 2 portrait rows (center banner row excluded). Assumes the
// collage has roughly equal vertical thirds: top portraits, center banner,
// bottom portraits. background-size 600% 300% with position col*20% row*100%.
const PANELS = [
  { col: 0, row: 0, label: "Models" },
  { col: 1, row: 0, label: "Influencers" },
  { col: 2, row: 0, label: "Creators" },
  { col: 3, row: 0, label: "Entrepreneurs" },
  { col: 4, row: 0, label: "Artists" },
  { col: 5, row: 0, label: "Stylists" },
  { col: 0, row: 1, label: "Campus Baddies" },
  { col: 1, row: 1, label: "Nightlife" },
  { col: 2, row: 1, label: "Everyday Baddies" },
  { col: 3, row: 1, label: "Fitness" },
  { col: 4, row: 1, label: "Travel" },
  { col: 5, row: 1, label: "Lifestyle" },
];

export default function HomeCollageCarousel() {
  const scrollRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pausedRef = useRef(false);
  const rafRef = useRef(null);
  const touchTimerRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion || !isPlaying) {
      cancelAnimationFrame(rafRef.current);
      return;
    }
    const container = scrollRef.current;
    if (!container) return;
    let lastTime = performance.now();
    const tick = (time) => {
      if (!pausedRef.current) {
        const delta = Math.min(time - lastTime, 100);
        container.scrollLeft += 0.035 * delta;
        const half = container.scrollWidth / 2;
        if (container.scrollLeft >= half) container.scrollLeft -= half;
      }
      lastTime = time;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reducedMotion, isPlaying]);

  const scrollByCards = useCallback((dir) => {
    const c = scrollRef.current;
    if (!c) return;
    const card = c.querySelector("[data-card]");
    const w = card ? card.offsetWidth + 16 : 200;
    c.scrollBy({ left: dir * w, behavior: "smooth" });
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollByCards(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); scrollByCards(1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); setIsPlaying((p) => !p); }
    },
    [scrollByCards]
  );

  const pauseTouch = () => {
    pausedRef.current = true;
    clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => { pausedRef.current = false; }, 3000);
  };

  return (
    <section
      className="collage-carousel"
      aria-label="BaddieLink community categories — more than just a pretty face"
    >
      <div className="collage-carousel-header">
        <span className="collage-carousel-wordmark">
          BaddieLink<sup>&trade;</sup>
        </span>
        <p className="collage-carousel-tagline">More Than Just a Pretty Face</p>
        <p className="collage-carousel-sub">
          CONNECT &bull; CREATE &bull; COLLABORATE &bull; GET NOTICED
        </p>
      </div>

      <div className="collage-carousel-controls">
        <button
          type="button"
          className="collage-carousel-btn"
          onClick={() => scrollByCards(-1)}
          aria-label="Previous portraits"
        >
          &lsaquo;
        </button>
        <button
          type="button"
          className="collage-carousel-btn"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? "Pause carousel" : "Play carousel"}
          aria-pressed={!isPlaying}
        >
          {isPlaying ? "\u23F8" : "\u25B6"}
        </button>
        <button
          type="button"
          className="collage-carousel-btn"
          onClick={() => scrollByCards(1)}
          aria-label="Next portraits"
        >
          &rsaquo;
        </button>
      </div>

      <div
        ref={scrollRef}
        className="collage-carousel-track"
        role="list"
        aria-label="Portrait category carousel — arrow keys to navigate, space to pause"
        tabIndex={0}
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { pausedRef.current = false; }}
        onTouchStart={pauseTouch}
        onFocus={() => { pausedRef.current = true; }}
        onBlur={() => { pausedRef.current = false; }}
        onKeyDown={handleKeyDown}
      >
        {[...PANELS, ...PANELS].map((panel, i) => (
          <div
            key={i}
            data-card
            role="listitem"
            aria-label={`${panel.label} — BaddieLink community category`}
            className="collage-carousel-card"
            style={{
              backgroundImage: `url(${COLLAGE_URL})`,
              backgroundSize: "600% 300%",
              backgroundPosition: `${panel.col * 20}% ${panel.row * 100}%`,
              backgroundRepeat: "no-repeat",
            }}
          >
            <span className="collage-carousel-label" aria-hidden="true">
              {panel.label}
            </span>
          </div>
        ))}
      </div>

      <p className="collage-carousel-disclaimer">
        Illustrative categories — not actual member profiles.
      </p>
    </section>
  );
}