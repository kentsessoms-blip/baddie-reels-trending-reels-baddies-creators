import React, { useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function SavedProfiles() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const key = ['saved-creators', user?.id];
  const list = useInfiniteQuery({ queryKey: key, enabled: !!user?.id, initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities.SavedCreator.filter({ created_by_id: user.id }, { sort: '-created_date', limit: 30, cursor: pageParam }),
    getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  const entries = list.data?.pages.flatMap(page => page.items) || [];
  const remove = async record => {
    setBusy(record.id); setError('');
    try {
      await base44.entities.SavedCreator.delete(record.id);
      await client.invalidateQueries({ queryKey: key });
      await client.invalidateQueries({ queryKey: ['saved-creator', user.id, record.username] });
    } catch { setError('Could not remove this saved profile. Try again.'); }
    finally { setBusy(null); }
  };
  return <main className="mx-auto min-h-[75vh] max-w-xl px-5 py-8">
    <h1 className="font-heading text-3xl font-semibold">Saved profiles</h1>
    {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
    {list.isPending ? <p role="status" className="mt-4">Loading your saved profiles…</p> : list.isError ? <button className="mt-4 underline" onClick={() => list.refetch()}>Retry loading saved profiles</button> : entries.length === 0 ? <p className="mt-4">No saved profiles yet. <Link className="underline" to="/people/find">Discover creators</Link></p> : <ul className="mt-5 grid gap-2">{entries.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card px-4 py-2"><Link className="min-h-11 content-center font-medium" to={`/profile/${encodeURIComponent(item.username)}`}>@{item.username}</Link><button type="button" disabled={busy !== null} className="min-h-11 text-sm underline" onClick={() => remove(item)} aria-label={`Remove @${item.username}`}>Remove</button></li>)}</ul>}
    {list.hasNextPage && <button type="button" className="mt-4 min-h-11 underline" disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>{list.isFetchingNextPage ? 'Loading…' : 'Load more'}</button>}
  </main>;
}