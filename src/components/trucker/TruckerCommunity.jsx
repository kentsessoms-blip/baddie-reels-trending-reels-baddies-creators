import React from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Users, ArrowUpRight, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PublicBaddiePageCard from '@/components/baddiepage/PublicBaddiePageCard';

export default function TruckerCommunity({ user }) {
  const feed = useInfiniteQuery({
    queryKey: ['trucker-community', user?.id || 'visitor'], initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data } = await base44.functions.invoke('getShowcaseCreators', { scope: 'all', collection: 'trucker', limit: 8, offset: pageParam });
      if (data.error) throw new Error(data.error);
      return data;
    },
    getNextPageParam: page => page.has_more ? Number(page.next_cursor) : undefined,
    staleTime: 30000,
  });
  const cards = feed.data?.pages.flatMap(page => page.items || []) || [];
  const state = feed.data?.pages[0]?.state;
  const joinPath = user ? '/dashboard?tab=featured' : '/register?returnTo=%2Fdashboard%3Ftab%3Dfeatured';
  return <section id="community" className="btr-section btr-community"><div className="btr-container">
    <div className="btr-community-heading"><div><p className="btr-kicker">SAME ROAD. YOUR OWN LANE.</p><h2>Meet your <em>road crew.</em></h2><p>Women truckers, lady truckers, BaddieTruckers: your road crew belongs here. Exploring CDL jobs for women or trucking careers for women? Connect with fellow drivers to share experiences and trucking resources.</p></div><Link className="btr-button" to={joinPath}>Join the road crew <ArrowUpRight size={18} /></Link></div>
    {feed.isLoading ? <div className="btr-feed-state" role="status"><Loader2 className="animate-spin" size={24} /><p>Finding your road crew…</p></div> : feed.isError ? <div className="btr-feed-state" role="alert"><p>We couldn’t load the community right now.</p><button className="btr-button" onClick={() => feed.refetch()}>Try again</button></div> : cards.length ? <div className="btr-member-grid">{cards.map(card => <PublicBaddiePageCard key={card.id} card={card} />)}</div> : <div className="btr-feed-state"><Users size={35} /><h3>{state === 'disabled' ? 'Discovery is taking a pit stop.' : 'The first crew starts with you.'}</h3><p>{state === 'disabled' ? 'Member discovery is paused. You can still create and manage your profile.' : 'No member profiles are available here yet. Opt in to trucking community discovery and submit your profile for review.'}</p><Link className="btr-text-link" to={joinPath}>Set up my discovery preferences ↗</Link></div>}
    {feed.hasNextPage && <button className="btr-button btr-load-more" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>{feed.isFetchingNextPage ? 'Loading…' : 'Meet more members'}</button>}
    <p className="btr-discovery-note">You choose to be seen. Listings require explicit trucking-community opt-in, general discovery consent, approval and a public profile. No live routes or precise locations are shared. Manage or withdraw in <Link to={joinPath}>Get Featured</Link>.</p>
  </div></section>;
}