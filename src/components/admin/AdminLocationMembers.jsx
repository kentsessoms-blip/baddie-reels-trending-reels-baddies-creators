import React from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { locationLabel } from '@/lib/memberLocation';
export default function AdminLocationMembers({ location, signups = false }) {
  const [days, setDays] = React.useState('30');
  const feed = useInfiniteQuery({ queryKey: ['admin-location-members', location, signups, days], initialPageParam: null,
    queryFn: async ({ pageParam }) => (await base44.functions.invoke('adminUserManagement', { action: 'list', location, limit: 50, before: pageParam, since: signups && days ? new Date(Date.now() - Number(days) * 86400000).toISOString() : undefined })).data,
    getNextPageParam: page => page.next_before || undefined });
  return <div className="space-y-3">
    {signups && <label className="text-sm">Signup period <select value={days} onChange={e => setDays(e.target.value)} className="ml-2 rounded-md border border-input bg-background p-2 text-foreground"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="">All time</option></select></label>}
    {feed.isPending && <p role="status">Loading members…</p>}
    {feed.isError && <p role="alert">Could not load members. <button onClick={() => feed.refetch()} className="underline">Retry</button></p>}
    <ul className="space-y-2">{feed.data?.pages.flatMap(p => p.users || []).map(member => <li key={member.id} className="rounded-xl border border-vibes-paper/15 bg-vibes-paper/5 p-3 text-sm"><p className="font-semibold">{member.name || member.email}{member.username && <Link className="ml-2 text-vibes-pink underline" to={`/${member.username}`}>@{member.username}</Link>}</p><p className="text-vibes-paper/70">{member.email} · {locationLabel(member) || 'Location not provided'}</p><p className="text-xs text-vibes-paper/60">Joined {new Date(member.created_date).toLocaleDateString()} · {member.tier} · {member.status}</p></li>)}</ul>
    {!feed.isPending && !feed.isError && !feed.data?.pages[0]?.users?.length && <p>No members match this location.</p>}
    {feed.hasNextPage && <button className="rounded-full border border-vibes-paper/30 px-4 py-2 text-sm" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>{feed.isFetchingNextPage ? 'Loading…' : 'Load more members'}</button>}
  </div>;
}