import React from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { locationLabel } from '@/lib/memberLocation';
export default function AdminLocationVideos({ location }) {
  const feed = useInfiniteQuery({ queryKey: ['admin-location-videos', location], initialPageParam: null,
    queryFn: async ({ pageParam }) => (await base44.functions.invoke('adminReels', { action: 'browse', location, cursor: pageParam })).data,
    getNextPageParam: page => page.next_cursor || undefined });
  return <div className="space-y-3">
    {feed.isPending && <p role="status">Loading videos…</p>}
    {feed.isError && <p role="alert">Could not load videos. <button onClick={() => feed.refetch()} className="underline">Retry</button></p>}
    <ul className="space-y-2">{feed.data?.pages.flatMap(p => p.items || []).map(video => <li key={video.id} className="rounded-xl border border-vibes-paper/15 bg-vibes-paper/5 p-3 text-sm"><p className="font-semibold">{video.title}</p><p className="text-vibes-paper/70">@{video.creator?.username || 'unknown'} · {locationLabel(video.creator) || 'Location not provided'}</p><p className="text-xs text-vibes-paper/60">{video.status} · {new Date(video.created_date).toLocaleDateString()}</p>{video.url && <a href={video.url} target="_blank" rel="noreferrer" className="text-vibes-pink underline">Watch video</a>}</li>)}</ul>
    {!feed.isPending && !feed.isError && !feed.data?.pages[0]?.items?.length && <p>No videos match this location.</p>}
    {feed.hasNextPage && <button className="rounded-full border border-vibes-paper/30 px-4 py-2 text-sm" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>{feed.isFetchingNextPage ? 'Loading…' : 'Load more videos'}</button>}
    <Link to="/admin/moderation" className="inline-block text-sm text-vibes-pink underline">Open moderation queue</Link>
  </div>;
}