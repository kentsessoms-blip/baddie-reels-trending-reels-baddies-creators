import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image } from '@/components/ui/image';
import { toast } from '@/components/ui/use-toast';
import { Nfc, ArrowLeft, Loader2, Check, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { useQrDataUrl } from '@/hooks/useQrDataUrl';
import MobileNav from '@/components/nav/MobileNav';

const DRAFT_KEY = 'register-card-draft';

// Primary customer entry: activate a preprogrammed card inside BaddieLink.
// The blank/unprogrammed-card self-registration is a clearly separated advanced
// help path — it still requires a physical NFC write the website can't perform.
export default function RegisterCard() {
  const { user, isLoadingAuth } = useAuth();
  const navigate = useNavigate();
  const [manualCode, setManualCode] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [profiles, setProfiles] = useState(null);
  const [draft, setDraft] = useState(() => { try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; } });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { setDraft(d => { const next = { ...d, idempotency_key: d.idempotency_key || (crypto.randomUUID?.() || Math.random().toString(36)) }; sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next)); return next; }); }, []);
  useEffect(() => { if (!user) return; base44.entities.BaddieProfile.filter({ created_by_id: user.id }).then(setProfiles).catch(() => setProfiles([])); }, [user]);
  const persist = (patch) => setDraft(d => { const next = { ...d, ...patch }; sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next)); return next; });

  const goToCard = (e) => {
    e.preventDefault();
    const c = manualCode.trim().toUpperCase();
    if (!c) { toast({ title: 'Enter your card code', variant: 'destructive' }); return; }
    navigate(`/t/${encodeURIComponent(c)}`);
  };

  const registerBlank = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!draft.profile_id) { setError('Choose a profile for this card.'); return; }
    setSubmitting(true); setError('');
    try {
      const { data } = await base44.functions.invoke('registerMyCard', { profile_id: draft.profile_id, nickname: draft.nickname || '', idempotency_key: draft.idempotency_key });
      if (data.error) throw new Error(data.error);
      setResult(data); sessionStorage.removeItem(DRAFT_KEY);
    } catch (err) { setError(err.response?.data?.error || err.message || 'Unable to register this blank card.'); }
    finally { setSubmitting(false); }
  };

  const copy = async () => { if (!result) return; try { await navigator.clipboard.writeText(result.tap_url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { toast({ title: 'Copy failed', variant: 'destructive' }); } };
  const blankUrl = result?.tap_url || '';
  const { dataUrl: blankQr } = useQrDataUrl(blankUrl, { margin: 4, width: 300 });

  return (
    <main className="min-h-screen bg-[#0b0b12] text-white">
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="font-serif text-xl font-semibold">BaddieLink<sup className="ml-0.5 text-[8px]">™</sup></Link>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">Dashboard</Link>
            <MobileNav />
          </div>
        </div>
      </header>
      <section className="max-w-2xl mx-auto px-5 py-8 pb-28 space-y-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white"><ArrowLeft className="w-4 h-4" /> Back</Link>
        <div>
          <h1 className="text-3xl font-bold">Activate Your Card</h1>
          <p className="mt-2 text-white/60 text-sm">Your preprogrammed BaddieLink card activates inside BaddieLink — no extra app required.</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center shrink-0"><Nfc className="w-5 h-5 text-white" /></div>
            <div>
              <p className="font-semibold">Tap your card or scan its QR</p>
              <p className="text-sm text-white/60">It opens activation automatically. New cards can be activated with an email code. Set up account sign-in afterward to manage your card.</p>
            </div>
          </div>
          <form onSubmit={goToCard} className="space-y-2">
            <Label htmlFor="manual-code">Or enter your card code manually</Label>
            <div className="flex gap-2">
              <Input id="manual-code" value={manualCode} onChange={e => setManualCode(e.target.value.toUpperCase())} placeholder="BL…" className="bg-white/5 border-white/10 font-mono" />
              <Button type="submit">Continue</Button>
            </div>
            <p className="text-xs text-white/40">The card code is printed on your packaging. If your card came with a separate private activation secret, you'll enter it on the next screen.</p>
          </form>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-4 text-sm text-amber-100/80">
          A card encoded with the BaddieLink homepage URL (https://www.baddielink.me/) can't be activated here — it doesn't carry a unique card code. Each BaddieLink card has its own unique link.
        </div>

        {/* Advanced: blank / unprogrammed card */}
        <div className="rounded-2xl border border-white/10 bg-white/5">
          <button onClick={() => setShowAdvanced(v => !v)} className="w-full flex items-center justify-between p-4 text-left" aria-expanded={showAdvanced}>
            <span className="font-medium flex items-center gap-2"><Nfc className="w-4 h-4 text-white/50" /> I have a blank / unprogrammed card</span>
            {showAdvanced ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
          </button>
          {showAdvanced && (
            <div className="border-t border-white/10 p-4 space-y-4">
              <p className="text-sm text-white/60">Advanced path for a blank NFC tag you already own. We'll issue a permanent link, but <strong>you must write it to the chip yourself with a compatible NFC-writing app</strong>. The website can't remotely alter your chip.</p>
              {isLoadingAuth ? (
                <div className="py-6 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>
              ) : !user ? (
                <div className="space-y-2">
                  <p className="text-sm text-white/60">Sign in to register a blank card.</p>
                  <div className="flex flex-wrap gap-2">
                    <Link to={`/login?returnTo=${encodeURIComponent('/register-card')}`}><Button size="sm">Sign in</Button></Link>
                    <Link to={`/register?returnTo=${encodeURIComponent('/register-card')}`}><Button size="sm" variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10">Create account</Button></Link>
                  </div>
                </div>
              ) : profiles === null ? (
                <div className="py-6 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>
              ) : profiles.length === 0 ? (
                <div className="space-y-2"><p className="text-sm text-white/60">Create your Baddie profile first.</p><Link to="/onboarding"><Button size="sm">Create my profile</Button></Link></div>
              ) : result ? (
                <div className="space-y-3">
                  <p className="flex items-center gap-2 text-emerald-400 font-semibold text-sm"><Check className="w-4 h-4" /> Permanent link issued</p>
                  <code className="block break-all rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-fuchsia-300">{blankUrl}</code>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={copy}>{copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy link</Button>
                    <a href={blankUrl} target="_blank" rel="noreferrer"><Button size="sm" variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10">Test link</Button></a>
                  </div>
                  <div className="text-center"><div className="inline-block p-2 bg-white rounded-lg"><Image src={blankQr} alt="QR for your blank card URL" className="w-32 h-32" /></div></div>
                  <ol className="list-decimal list-inside text-xs text-white/60 space-y-1">
                    <li>Open a compatible NFC-writing app on a phone that supports tag writing.</li>
                    <li>Write a URL/URI record with the permanent link above.</li>
                    <li>Hold your blank tag to the phone to write, then scan it to confirm.</li>
                  </ol>
                  <p className="text-xs text-amber-200/80">iPhone browser NFC writing isn't reliable — use a dedicated NFC app. Don't permanently lock the tag while testing. A printed QR can't be changed without replacing the print.</p>
                  <Button size="sm" variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10" onClick={() => { setResult(null); const key = crypto.randomUUID?.() || Math.random().toString(36); setDraft({ idempotency_key: key }); sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ idempotency_key: key })); }}>Register another blank card</Button>
                </div>
              ) : (
                <form onSubmit={registerBlank} className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="blank-profile">Profile this card points to</Label>
                    <select id="blank-profile" value={draft.profile_id || ''} onChange={e => persist({ profile_id: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                      <option value="">Choose a profile…</option>
                      {profiles.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="blank-nick">Nickname (optional)</Label>
                    <Input id="blank-nick" value={draft.nickname || ''} onChange={e => persist({ nickname: e.target.value.slice(0, 80) })} placeholder="e.g. Pink keychain" className="bg-white/5 border-white/10" />
                  </div>
                  {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
                  <Button type="submit" size="sm" disabled={submitting} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">{submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Nfc className="w-4 h-4" />} Issue permanent link</Button>
                  <p className="text-xs text-white/40">No charge, no order, no shipment. This only issues a link for a card you already own.</p>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}