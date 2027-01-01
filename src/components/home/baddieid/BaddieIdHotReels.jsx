import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clapperboard, Play } from 'lucide-react';
import { Image } from '@/components/ui/image';
import useVibesFeed from '@/components/vibes/feed/useVibesFeed';

const tabs = [['for_you', 'For You'], ['following', 'Following'], ['trending', 'Trending'], ['lifestyle', 'Lifestyle']];
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export default function BaddieIdHotReels({ user }) {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(() => params.get('feed') === 'following' ? 'following' : 'for_you');
  const feed = useVibesFeed(tab === 'lifestyle' ? 'all' : tab, tab === 'lifestyle' ? 'lifestyle' : null);
  const reels = feed.items.filter((reel) => !reel.is_example && !reel.access && (!reel.audience || reel.audience === 'public')).slice(0, 3);
  const guestFollowing = tab === 'following' && !user;
  return <section className="bih-reels" aria-labelledby="bih-hot-reels">
    <div className="bih-section-head"><h2 id="bih-hot-reels"><Clapperboard aria-hidden="true" /> Hot Reels</h2></div>
    <div className="bih-reel-tabs" role="group" aria-label="Hot Reels categories">
      {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => {
        if (key === tab) return;
        setTab(key);
        window.base44NativeBridge?.haptics?.selection();
      }}>{label}</button>)}
    </div>
    {guestFollowing ? <div className="bih-reel-status"><p>See reels from creators you follow.</p><Link to="/login?returnTo=%2F%3Ffeed%3Dfollowing">Sign in</Link></div>
      : feed.isPending ? <p className="bih-reel-status" role="status">Loading reels…</p>
      : feed.isError ? <div className="bih-reel-status"><p>Couldn’t load reels.</p><button type="button" onClick={() => feed.refetch()}>Try again</button></div>
      : reels.length === 0 ? <div className="bih-reel-status"><p>{tab === 'following' ? 'No public reels from people you follow yet.' : 'No public reels to show here yet.'}</p>
        <Link to={tab === 'following' ? '/people/find' : '/reels'}>{tab === 'following' ? 'Find creators' : 'Explore Reels'}</Link></div>
      : <div className="bih-reel-grid">
        {reels.map((reel) => {
          const count = Number.isFinite(reel.view_count) && reel.view_count >= 0 ? compact.format(reel.view_count) : null;
          return <Link key={reel.id} to={`/vibe/${encodeURIComponent(reel.id)}`} aria-label={`Watch ${reel.title}${count ? `, ${count} views` : ''}`}>
            <Clapperboard aria-hidden="true" />
            {reel.thumbnail && <Image src={reel.thumbnail} alt="" loading="lazy" className="bih-reel-image" />}
            <span className="bih-reel-info"><Play fill="currentColor" size={13} aria-hidden="true" /><span>{count ?? reel.title}</span></span>
          </Link>;
        })}
      </div>}
  </section>;
}