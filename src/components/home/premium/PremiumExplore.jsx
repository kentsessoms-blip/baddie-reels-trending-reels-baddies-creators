import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Film, Play, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { reelCall, reelThumbnailUrl } from "@/lib/reels";
import { selectPublicReels } from "@/lib/premiumDiscovery";
import { useAuth } from "@/lib/AuthContext";

export default function PremiumExplore() {
  const { user } = useAuth();
  const [handle, setHandle] = useState("");
  const navigate = useNavigate();
  const feed = useQuery({
    queryKey: ["premium-home-public-reels", user?.id || "guest"],
    queryFn: () => reelCall("getReelsFeed", {}),
    staleTime: 30000, retry: false,
  });
  const showcase = useQuery({
    queryKey: ["premium-home-showcase", user?.id || "guest"],
    queryFn: async () => (await base44.functions.invoke("getShowcaseCreators", { scope: "featured", limit: 3 })).data,
    staleTime: 30000, retry: false,
  });
  const reels = selectPublicReels(feed.data, undefined, 3);
  const creators = (showcase.data?.items || []).filter((item) => item.username).slice(0, 3);
  const lookup = (event) => {
    event.preventDefault();
    const value = handle.trim().replace(/^@/, "").toLowerCase();
    if (/^[a-z0-9_]{2,30}$/.test(value)) navigate(`/profile/${encodeURIComponent(value)}?tab=links`);
  };

  return (
    <section className="pr-section" id="pr-explore">
      <div className="pr-wrap">
        <div className="pr-section-top">
          <div><h2>Discover your next <em>favorite creator.</em></h2><p className="pr-section-desc">Watch public Reels, explore profiles and find the links behind the content.</p></div>
          <Link to="/reels" className="pr-btn pr-outline">Watch all Reels <ArrowUpRight size={16} /></Link>
        </div>
        <form className="pr-discover-search" role="search" onSubmit={lookup}>
          <Search size={19} aria-hidden="true" />
          <input aria-label="Find a creator username" placeholder="Find a creator by @username" value={handle} onChange={(e) => setHandle(e.target.value)} />
          <button type="submit" disabled={!/^[a-z0-9_]{2,30}$/i.test(handle.trim().replace(/^@/, ""))}>Find creator</button>
        </form>
        {feed.isPending ? <div role="status" className="pr-creator-grid"><span className="sr-only">Loading public Reels</span>{[1,2,3].map(n => <div className="pr-creator-skeleton" key={n} />)}</div>
          : reels.length ? <div className="pr-creator-grid">
            {reels.map(reel => {
              const poster = reelThumbnailUrl(reel);
              return <Link key={reel.id} to={`/vibe/${encodeURIComponent(reel.id)}`} className="pr-creator">
                {poster ? <Image src={poster} alt="" fittingType="fill" loading="lazy" /> : <Film size={38} className="pr-fallback-icon" aria-hidden="true" />}
                <span className="pr-reel-play"><Play size={18} fill="currentColor" aria-hidden="true" /></span>
                <div className="pr-creator-info"><strong>@{reel.creator.username}</strong><span>{reel.caption || reel.title || "Watch Reel"}</span></div>
              </Link>;
            })}
          </div> : <div className="pr-creator-empty">
            <p>{feed.isError ? "Reels couldn't load just now. Try the feed directly." : "Public Reels will appear here as creators share them."}</p>
            <Link to="/reels" className="pr-btn pr-outline">Open Reels</Link>
          </div>}
        {!!creators.length && <div className="pr-real-creators">
          <div className="pr-section-top"><h3>Meet the community</h3><Link to="/reels-tv/places">More creators <ArrowUpRight size={15} /></Link></div>
          <div className="pr-profile-grid">{creators.map(creator => <Link key={creator.id || creator.username} className="pr-profile-tile" to={`/profile/${encodeURIComponent(creator.username)}?tab=links`}>
            {creator.photo_url ? <Image src={creator.photo_url} alt="" fittingType="fill" /> : <span className="pr-profile-initial">{creator.username[0].toUpperCase()}</span>}
            <div><strong>{creator.display_name || creator.username}</strong><span>@{creator.username}</span></div><ArrowUpRight size={16} />
          </Link>)}</div>
        </div>}
      </div>
    </section>
  );
}
