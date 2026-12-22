import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

// Real members who opted into discovery, shown in the premium reel-card style.
// Nothing is invented: when no one has opted in yet the section invites the
// visitor to be the first instead of showing example creators.
export default function PremiumExplore() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke("getShowcaseCreators", { scope: "featured", limit: 3 });
        const items = res?.data?.items || [];
        if (!cancelled) setCreators(items.filter((item) => item.username).slice(0, 3));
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
          <Link to="/links" className="pr-btn pr-outline">Explore all creators</Link>
        </div>

        {loading ? (
          <div className="pr-creator-grid" aria-hidden="true">
            <div className="pr-creator-skeleton" />
            <div className="pr-creator-skeleton" />
            <div className="pr-creator-skeleton" />
          </div>
        ) : creators.length ? (
          <div className="pr-creator-grid">
            {creators.map((creator) => (
              <Link
                key={creator.id}
                to={`/profile/${encodeURIComponent(creator.username)}`}
                className="pr-creator"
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