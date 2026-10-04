import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Check, Nfc, ShieldCheck, ArrowLeft } from 'lucide-react';

// In-app activation for a preprogrammed, unclaimed card. The card code arrives
// from the public /t/:code redirect; the one-time activation secret is entered
// here and verified atomically by claimCard. The public URL alone can't claim.
export default function ActivateCard({ code }) {
  const { user, isLoadingAuth } = useAuth();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState(null);
  const [profileId, setProfileId] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user) return;
    base44.entities.BaddieProfile.filter({ created_by_id: user.id })
      .then(list => { setProfiles(list); if (list[0]) setProfileId(list[0].id); })
      .catch(() => setProfiles([]));
  }, [user]);

  const activate = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!profileId) { setError('Choose a profile to activate this card.'); return; }
    if (!secret.trim()) { setError('Enter your one-time activation secret.'); return; }
    setBusy(true); setError('');
    try {
      const { data } = await base44.functions.invoke('claimCard', { card_code: code, pin: secret.trim().toUpperCase(), profile_id: profileId });
      if (data.error) throw new Error(data.error);
      setDone(true);
    } catch (err) {
      if (err.response?.status === 401) { navigate(`/login?returnTo=${encodeURIComponent('/t/' + code)}`); return; }
      setError(err.response?.data?.error || 'Unable to activate this card. Check your activation secret.');
    } finally { setBusy(false); }
  };

  const returnTo = encodeURIComponent(`/t/${code}`);

  return (
    <main className="min-h-screen bg-[#0b0b12] text-white grid place-items-center px-5 py-10">
      <div className="w-full max-w-md space-y-5">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white"><ArrowLeft className="w-4 h-4" /> BaddieLink</Link>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center mx-auto"><Nfc className="w-6 h-6 text-white" /></div>
            <p className="mt-3 text-xs tracking-widest text-fuchsia-400 font-bold uppercase">BaddieLink · {code}</p>
            <h1 className="mt-2 text-2xl font-bold">Activate Your Card</h1>
          </div>

          {done ? (
            <div className="space-y-4 text-center">
              <p className="flex items-center justify-center gap-2 text-emerald-400 font-semibold"><Check className="w-5 h-5" /> Card activated</p>
              <p className="text-sm text-white/60">Your card now points to your Baddie profile. The next tap opens your page.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/dashboard?tab=mycards"><Button>Go to My Cards</Button></Link>
                <a href={`/t/${code}`}><Button variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10">Test link</Button></a>
              </div>
            </div>
          ) : isLoadingAuth ? (
            <div className="py-8 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
          ) : !user ? (
            <div className="space-y-4">
              <p className="text-sm text-white/60">Sign in or create an account to activate this card. You'll complete account verification, then enter the separate one-time activation secret from your card packaging.</p>
              <div className="flex flex-col gap-2">
                <Link to={`/login?returnTo=${returnTo}`}><Button className="w-full">Sign in</Button></Link>
                <Link to={`/register?returnTo=${returnTo}`}><Button variant="outline" className="w-full bg-transparent border-white/15 text-white hover:bg-white/10">Create account</Button></Link>
              </div>
              <p className="text-xs text-white/40 text-center">The public card link alone can't activate or claim a card. Keep your one-time secret private.</p>
            </div>
          ) : profiles === null ? (
            <div className="py-8 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
          ) : profiles.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-white/60">You need a Baddie profile before activating a card.</p>
              <Link to="/onboarding"><Button className="w-full">Create my profile</Button></Link>
            </div>
          ) : (
            <form onSubmit={activate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ac-profile">Profile this card opens</Label>
                <select id="ac-profile" value={profileId} onChange={e => setProfileId(e.target.value)} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                  {profiles.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}{p.display_name ? ` — ${p.display_name}` : ''}</option>)}
                </select>
                <p className="text-xs text-white/40">You can change this later in My Cards without rewriting the card.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ac-secret">One-time activation secret</Label>
                <Input id="ac-secret" type="password" value={secret} onChange={e => setSecret(e.target.value.toUpperCase())} placeholder="Secret from card packaging" autoComplete="off" className="bg-white/5 border-white/10 font-mono" />
                <p className="text-xs text-white/40">Found on a separate scratch-off or insert — never printed on the NFC chip or QR.</p>
              </div>
              {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />} Activate card
              </Button>
            </form>
          )}
        </div>
        <p className="text-center text-xs text-white/30">A card encoded with the BaddieLink homepage URL can't be activated here — each card needs its own unique link.</p>
      </div>
    </main>
  );
}