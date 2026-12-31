import React, { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function SavedCreatorButton({ profile, viewer }) {
  const { pathname, search } = useLocation();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const key = ['saved-creator', viewer?.id, profile?.username];
  const eligible = !!profile?.username && (!viewer || viewer.id !== profile.created_by_id);
  const saved = useQuery({ queryKey: key, enabled: eligible && !!viewer?.id, queryFn: () => base44.entities.SavedCreator.filter({ created_by_id: viewer.id, username: profile.username }, '-created_date', 1) });
  if (!eligible) return null;
  if (!viewer) return <Link className="rtv-btn rtv-btn-ghost" to={`/login?returnTo=${encodeURIComponent(pathname + search)}`}><Bookmark size={16} /> Save profile</Link>;
  const record = saved.data?.[0];
  const toggle = async () => {
    setBusy(true); setError('');
    try {
      if (record) await base44.entities.SavedCreator.delete(record.id);
      else await base44.entities.SavedCreator.create({ username: profile.username });
      await client.invalidateQueries({ queryKey: ['saved-creators', viewer.id] });
      await client.invalidateQueries({ queryKey: key });
    } catch { setError('Could not update saved profiles. Try again.'); }
    finally { setBusy(false); }
  };
  return <><button type="button" aria-pressed={!!record} disabled={busy || saved.isPending} onClick={saved.isError ? () => saved.refetch() : toggle} className="rtv-btn rtv-btn-ghost"><Bookmark size={16} /> {saved.isError ? 'Retry saved status' : record ? 'Saved profile' : 'Save profile'}</button>{error && <span role="alert">{error}</span>}</>;
}