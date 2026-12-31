import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

// Real members who opted into discovery, shown in the premium reel-card style.
// Nothing is invented: when no one has opted in yet the section invites the
// visitor to be the first instead of showing example creators.
export default function PremiumExplore() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const rail = useRef(null);
  useEffect(() => {
    const node = rail.current;
    if (paused || !node || creators.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (document.hidden || node.matches(':hover, :focus-within')) return;
      const limit = node.scrollWidth - node.clientWidth;
      const first = node.firstElementChild;
      if (limit > 0 && first) node.scrollTo({ left: node.scrollLeft >= limit - 2 ? 0 : Math.min(limit, node.scrollLeft + first.offsetWidth + 16), behavior: 'smooth' });
    }, 3500);
    return () => clearInterval(timer);
  }, [paused, creators]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke("getShowcaseCreators", { scope: "featured", limit: 12 });
        const items = res?.data?.items || [];
        if (!cancelled) setCreators(items.filter((item) => item.username));
      } catch {
        if (!cancelled) setCreators([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="pr-section" id="pr-explore">
      <div className="pr-wrap">
        <div className="pr-section-top">
          <div>
            <div className="pr-kicker">The Baddie community</div>
            <h2>Don't just link it.<br /><em>Reel it.</em></h2>
            <p className="pr-section-desc">Discover new creators and get a taste of what they're about.</p>
          </div>
          <div className="flex flex-wrap gap-2"><Link to="/people/find" className="pr-btn pr-outline">Explore all creators</Link>{creators.length > 1 && <button type="button" className="pr-btn pr-outline" onClick={() => setPaused(value => !value)}>{paused ? 'Play showcase' : 'Pause showcase'}</button>}</div>
        </div>

        {loading ? (
          <div className="pr-creator-grid" aria-hidden="true">
            <div className="pr-creator-skeleton" />
            <div className="pr-creator-skeleton" />
            <div className="pr-creator-skeleton" />
          </div>
        ) : creators.length ? (
          <div ref={rail} role="region" aria-label="Approved creators" tabIndex={0} className="grid auto-cols-[72%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:auto-cols-[44%] lg:auto-cols-[calc((100%_-_2rem)/3)]">
            {creators.map((creator) => (
              <Link
                key={creator.id}
                to={`/profile/${encodeURIComponent(creator.username)}`}
                className="pr-creator snap-start"
              >
                {creator.photo_url ? (
                  <Image src={creator.photo_url} alt={creator.display_name || creator.username} fittingType="fill" />
                ) : null}
                {creator.categories?.[0] ? (
                  <span className="pr-creator-cat">{String(creator.categories[0]).replace(/_/g, " ")}</span>
                ) : null}
                <div className="pr-creator-info">
                  <strong>@{creator.username}</strong>
                  <span>{creator.display_name || "BaddieLink creator"}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="pr-creator-empty">
            <p>No creators have turned on discovery yet. Claim your link and be the first one here.</p>
            <Link to="/register" className="pr-btn">Create your profile</Link>
          </div>
        )}
      </div>
    </section>
  );
}