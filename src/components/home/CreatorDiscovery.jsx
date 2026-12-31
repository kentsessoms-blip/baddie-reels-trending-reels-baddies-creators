import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import MemberLocationFields from '@/components/profile/MemberLocationFields';
import { memberStates } from '@/lib/memberLocation';
import { Image } from '@/components/ui/image';
import { reelThumbnailUrl } from '@/lib/reels';
import { useAuth } from '@/lib/AuthContext';

export default function CreatorDiscovery() {
  const { user } = useAuth();
  const [fields, setFields] = useState({});
  const [filter, setFilter] = useState(null);
  const home = useQuery({ queryKey: ['homepage-real-trending', user?.id], queryFn: async () => (await base44.functions.invoke('getReelsHome', {})).data });
  const location = useQuery({ queryKey: ['homepage-creator-location', filter, user?.id], enabled: !!filter, queryFn: async () => (await base44.functions.invoke('getShowcaseCreators', filter)).data });
  const sections = home.data?.sections || [];
  const trending = sections.find(item => item.key === 'trending')?.items || [];
  const creators = [...new Map(trending.filter(reel => reel.creator?.username).map(reel => [reel.creator.username, reel.creator])).values()];
  const submit = event => {
    event.preventDefault();
    const { country_code, state_code, city } = fields;
    if (!country_code) { setFilter(null); return; }
    const admin_region = memberStates(country_code).find(state => state.code === state_code)?.name || state_code;
    setFilter({ scope: city?.trim() ? 'city' : admin_region ? 'state' : 'country', country_code, city: city?.trim(), admin_region, limit: 12 });
  };
  return <section className="pr-section" aria-label="Creator discovery and trending">
    <div className="pr-wrap grid gap-8">
      {home.isPending && <p role="status">Loading trending Reels…</p>}
      {home.isError && <button type="button" className="justify-self-start underline" onClick={() => home.refetch()}>Reload trending Reels</button>}
      {creators.length > 0 && <section><h2 className="text-xl font-semibold">Trending creators</h2><div className="mt-3 flex flex-wrap gap-3">{creators.map(creator => <Link className="pr-btn pr-outline" key={creator.username} to={`/profile/${encodeURIComponent(creator.username)}`}>@{creator.username}</Link>)}</div></section>}
      {trending.length > 0 && <section><h2 className="text-xl font-semibold">Trending Reels</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{trending.map(reel => <Link key={reel.id} to={`/vibe/${encodeURIComponent(reel.id)}`} className="group flex min-w-0 flex-col items-stretch overflow-hidden rounded-xl border border-bl-ivory/20">{reelThumbnailUrl(reel) && <Image src={reelThumbnailUrl(reel)} alt="" className="aspect-video w-full object-cover" loading="lazy" />}<span className="truncate p-3 text-sm">{reel.title || reel.caption || 'Watch Reel'}</span></Link>)}</div></section>}
      <section id="creator-location" className="scroll-mt-24"><h2 className="mb-4 text-xl font-semibold">Discover by location</h2><form onSubmit={submit} className="grid gap-3"><MemberLocationFields value={fields} onChange={value => { setFields(value); if (!value.country_code) setFilter(null); }} filtering /><button type="submit" disabled={!fields.country_code} className="pr-btn pr-outline justify-self-start disabled:opacity-50">Find creators</button></form>
        {filter && <div className="mt-4" aria-live="polite">{location.isPending ? 'Finding creators…' : location.isError ? 'Could not load creators. Try again.' : location.data?.items?.length ? <div className="flex flex-wrap gap-3">{location.data.items.map(creator => <Link key={creator.username} to={`/profile/${encodeURIComponent(creator.username)}`} className="pr-btn pr-outline">@{creator.username}</Link>)}</div> : location.data?.note || 'No approved creators found for this location.'}</div>}
      </section>
      <section><h2 className="text-xl font-semibold">Baddest Baddie</h2><p className="my-3 text-sm text-bl-ivory/75">See competition status, entry rules and rounds.</p><Link to="/baddest-baddie" className="pr-btn pr-outline">Explore the competition</Link></section>
    </div>
  </section>;
}