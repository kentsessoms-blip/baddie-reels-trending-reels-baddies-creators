import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, KeyRound, Rocket } from 'lucide-react';
import ActivationError from '@/components/cards/ActivationError';

// Shows what the AI built from the member's answers, then — on one tap —
// writes the profile, adds the starter links and connects the card.
export default function ClaimDraftPreview({ cardCode, mode, draft, username, profile, onLive }) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const makeItLive = async () => {
    if (busy) return;
    if (mode === 'secret' && !pin.trim()) {
      setError('Enter the activation code that came with your card.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const invoke = base44.functions.invoke;
      let active = profile;
      if (!active) {
        const created = await invoke('createProfile', { username, display_name: draft.display_name, bio: draft.bio });
        if (created.data?.error) throw new Error(created.data.error);
        active = created.data.profile;
      }
      const saved = await invoke('saveProfile', {
        profileId: active.id,
        fields: { display_name: draft.display_name, bio: draft.bio, visibility: 'public' },
      });
      if (saved.data?.error) throw new Error(saved.data.error);
      active = saved.data.profile || active;

      const claim = mode === 'secret'
        ? await invoke('claimCard', { card_code: cardCode, pin: pin.trim().toUpperCase(), username: active.username })
        : await invoke('activateMyCard', { card_code: cardCode, username: active.username });
      if (claim.data?.error) throw new Error(claim.data.error);

      const existing = await base44.entities.BaddieLink.filter({ profile_id: active.id }, { sort: '-order', limit: 1, fields: ['order'] });
      let order = ((existing.items || [])[0]?.order ?? -1) + 1;
      for (const link of draft.links || []) {
        await base44.entities.BaddieLink.create({
          profile_id: active.id,
          profile_visibility: 'public',
          profile_is_age_restricted: false,
          approved_emails: [],
          category: 'social',
          label: link.label,
          url: link.url,
          icon: link.icon,
          enabled: true,
          access_level: 'public',
          button_style: 'default',
          order,
        });
        order += 1;
      }
      onLive({ username: active.username, alreadyActive: !!claim.data?.already_active, links: (draft.links || []).length });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Unable to finish setup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/[0.06] p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-fuchsia-300">Your profile draft</p>
        <div>
          <p className="text-lg font-bold">{draft.display_name}</p>
          <p className="mt-1 text-sm text-white/70">{draft.bio}</p>
        </div>
        {(draft.links || []).length > 0 && (
          <ul className="space-y-1.5">
            {(draft.links || []).map((l) => (
              <li key={l.url} className="flex items-center gap-2 text-xs text-white/60">
                <span className="text-base leading-none">{l.icon}</span>
                <span className="text-white/80">{l.label}</span>
                <span className="min-w-0 truncate">{l.url}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {mode === 'secret' && (
        <div className="space-y-2">
          <Label htmlFor={`claim-code-${cardCode}`} className="text-xs text-white/60">Activation code from your packaging</Label>
          <Input
            id={`claim-code-${cardCode}`}
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value.toUpperCase())}
            autoComplete="off"
            className="h-12 bg-white/5 border-white/10 font-mono"
          />
          <p className="text-[11px] text-white/40">This private one-time code is what links the card to you. It's printed separately — never on the card or the QR.</p>
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/60 space-y-1">
        <p className="text-white/80 font-medium">What happens next</p>
        <p>• Your profile {profile ? `@${profile.username}` : `@${username}`} goes live, so taps open it.</p>
        <p>• {(draft.links || []).length} starter link{(draft.links || []).length === 1 ? '' : 's'} added — edit or add more any time.</p>
        <p>• This card is connected to you. Nothing is written to the chip.</p>
      </div>

      {error && <ActivationError error={{ message: error }} />}

      <Button onClick={makeItLive} disabled={busy} className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-base font-semibold">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'secret' ? <KeyRound className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
        {busy ? 'Connecting your card…' : 'Make it live'}
      </Button>
    </div>
  );
}