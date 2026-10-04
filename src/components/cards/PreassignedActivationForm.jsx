import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck } from 'lucide-react';
import UsernameField from '@/components/cards/UsernameField';
import ActivationError from '@/components/cards/ActivationError';

// Username-only activation for a card already linked to the member's account.
export default function PreassignedActivationForm({ cardCode, profiles, onActivated }) {
  const [username, setUsername] = useState(profiles[0]?.username || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!username.trim()) { setError({ message: 'Enter your BaddieLink username.' }); return; }
    setBusy(true); setError(null);
    try {
      const { data } = await base44.functions.invoke('activateMyCard', { card_code: cardCode, username });
      onActivated({ username: data.username, alreadyActive: !!data.already_active });
    } catch (err) {
      const d = err.response?.data || {};
      setError({ message: d.error || 'Unable to activate this card. Please try again.', code: d.code });
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <UsernameField id={`username-${cardCode}`} value={username} onChange={setUsername} profiles={profiles} />
      <p className="text-xs text-white/50">Activating updates where this card sends people on our servers. Nothing is written to the chip, and you can change it later in My Cards.</p>
      {error && <ActivationError error={error} />}
      <Button type="submit" disabled={busy} className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-base font-semibold">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />} Activate Card
      </Button>
    </form>
  );
}