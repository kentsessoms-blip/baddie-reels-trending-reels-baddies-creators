import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, KeyRound } from 'lucide-react';
import UsernameField from '@/components/cards/UsernameField';
import ActivationError from '@/components/cards/ActivationError';

// Fallback for cards that weren't linked to an account at purchase: the private
// one-time secret that came separately proves ownership; the link alone can't.
export default function SecretActivationForm({ cardCode, profiles, onActivated }) {
  const [username, setUsername] = useState(profiles[0]?.username || '');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!secret.trim()) { setError({ message: 'Enter the private activation secret that came with your card.' }); return; }
    setBusy(true); setError(null);
    try {
      const { data } = await base44.functions.invoke('claimCard', { card_code: cardCode, pin: secret.trim().toUpperCase(), username });
      onActivated({ username: data.username, alreadyActive: false });
    } catch (err) {
      setError({ message: err.response?.data?.error || 'Unable to activate this card. Check your secret and try again.', code: 'not_assigned' });
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-white/60">This card wasn't linked to an account when it was sold. Enter the private one-time secret that came separately with it. No secret? Contact support.</p>
      <UsernameField id={`username-${cardCode}`} value={username} onChange={setUsername} profiles={profiles} />
      <div className="space-y-2">
        <Label htmlFor="activation-secret">Private activation secret</Label>
        <Input id="activation-secret" type="password" value={secret} onChange={(e) => setSecret(e.target.value.toUpperCase())} autoComplete="off" className="h-12 bg-white/5 border-white/10 font-mono" />
      </div>
      {error && <ActivationError error={error} />}
      <Button type="submit" disabled={busy} className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-base font-semibold">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} Activate Card
      </Button>
    </form>
  );
}