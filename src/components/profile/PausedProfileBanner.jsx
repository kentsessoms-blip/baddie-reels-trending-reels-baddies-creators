import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';

export default function PausedProfileBanner({ profile }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scheduled = profile?.schedule_enabled && (Date.parse(profile.schedule_go_live_at) > Date.now() || Date.parse(profile.schedule_hide_at) <= Date.now());
  if (!profile || (profile.visibility !== 'paused' && (!scheduled || profile.visibility === 'private' || profile.is_private))) return null;
  async function unpause() {
    setBusy(true); setError('');
    try {
      await base44.functions.invoke('saveProfile', { profileId: profile.id, fields: { visibility: 'public', is_private: false, schedule_enabled: false } });
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to unpause your profile. Please try again.');
      setBusy(false);
    }
  }
  return <aside className="relative z-10 space-y-2 border border-border bg-card p-4 text-card-foreground">
    <p className="font-semibold">Your profile is paused and visitors cannot see it</p>
    {scheduled && <p className="text-sm">Your visibility schedule is keeping it offline. Unpausing turns off the schedule.</p>}
    <Button onClick={unpause} disabled={busy}>{busy ? 'Unpausing…' : 'Unpause'}</Button>
    {error && <p role="alert">{error}</p>}
  </aside>;
}