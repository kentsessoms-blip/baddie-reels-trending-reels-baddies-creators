import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image } from '@/components/ui/image';
import { toast } from '@/components/ui/use-toast';
import { cardTapUrl } from '@/lib/profileUrl';
import { Copy, QrCode, Nfc, Loader2, Check, ArrowLeft, ExternalLink } from 'lucide-react';

const DRAFT_KEY = 'register-card-draft';

export default function RegisterCard() {
  const { user, isLoadingAuth } = useAuth();
  const [profiles, setProfiles] = useState(null);
  const [draft, setDraft] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; }
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Stable idempotency key per registration attempt so retries don't duplicate.
  useEffect(() => {
    setDraft(d => {
      const next = { ...d, idempotency_key: d.idempotency_key || (crypto.randomUUID?.() || Math.random().toString(36)) };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    base44.entities.BaddieProfile.filter({ created_by_id: user.id })
      .then(setProfiles)
      .catch(() => setProfiles([]));
  }, [user]);

  const persist = (patch) => setDraft(d => {
    const next = { ...d, ...patch };
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    return next;
  });

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!draft.profile_id) { setError('Choose a profile for this card.'); return; }
    setSubmitting(true); setError('');
    try {
      const { data } = await base44.functions.invoke('registerMyCard', {
        profile_id: draft.profile_id,
        nickname: draft.nickname || '',
        idempotency_key: draft.idempotency_key,
      });
      if (data.error) throw new Error(data.error);
      setResult(data);
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Unable to register your card.');
    } finally { setSubmitting(false); }
  };

  const copy = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.tap_url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast({ title: 'Copy failed', description: 'Long-press the link to copy.', variant: 'destructive' }); }
  };

  const cardUrl = result?.tap_url || '';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=${encodeURIComponent(cardUrl)}`;

  return (
    <main className="min-h-screen bg-[#0b0b12] text-white">
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="font-serif text-xl font-semibold">BaddieLink<sup className="ml-0.5 text-[8px]">™</sup></Link>
          <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">Dashboard</Link>
        </div>
      </header>

      <section className="max-w-2xl mx-auto px-5 py-8 pb-28 space-y-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white"><ArrowLeft className="w-4 h-4" /> Back</Link>
        <div>
          <h1 className="text-3xl font-bold">Register My Card</h1>
          <p className="mt-2 text-white/60 text-sm">Register a blank NFC card you own to your Baddie profile. We issue a permanent link you program onto the chip yourself.</p>
        </div>

        {isLoadingAuth ? (
          <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
        ) : !user ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <p className="font-semibold">Sign in to register your card</p>
            <p className="text-sm text-white/60">Registering a card requires a BaddieLink account and a profile. Any nickname you enter is saved while you sign in.</p>
            <div className="flex flex-wrap gap-2">
              <Link to={`/login?returnTo=${encodeURIComponent('/register-card')}`}><Button>Sign in</Button></Link>
              <Link to={`/register?returnTo=${encodeURIComponent('/register-card')}`}><Button variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10">Create account</Button></Link>
            </div>
          </div>
        ) : profiles === null ? (
          <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
        ) : profiles.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <p className="font-semibold">Create your Baddie profile first</p>
            <p className="text-sm text-white/60">A card points to a profile. Set up your page, then come back to register a card.</p>
            <Link to="/onboarding"><Button>Create my profile</Button></Link>
          </div>
        ) : result ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
              <p className="font-semibold flex items-center gap-2"><Check className="w-5 h-5 text-emerald-400" /> Card registered</p>
              <p className="text-sm text-white/60 mt-1">Your permanent card link is below. Program it onto your NFC chip — registration alone does not write the chip.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
              <Label>Permanent card URL</Label>
              <code className="block break-all rounded-xl bg-black/40 border border-white/10 px-3 py-3 text-sm text-fuchsia-300">{cardUrl}</code>
              <div className="flex flex-wrap gap-2">
                <Button onClick={copy}>{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy link</Button>
                <a href={cardUrl} target="_blank" rel="noreferrer"><Button variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10"><ExternalLink className="w-4 h-4" /> Test link</Button></a>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-sm font-semibold mb-3 flex items-center justify-center gap-2"><QrCode className="w-4 h-4" /> QR code for this card</p>
              <div className="inline-block p-3 bg-white rounded-xl"><Image src={qrSrc} alt="QR code for your card URL" className="w-44 h-44" /></div>
              <p className="text-xs text-white/50 mt-3">A printed QR can't be changed later without replacing the print. This QR encodes the permanent card URL, not your username.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
              <p className="font-semibold flex items-center gap-2"><Nfc className="w-4 h-4 text-fuchsia-400" /> Program your NFC chip</p>
              <ol className="list-decimal list-inside text-sm text-white/70 space-y-1.5">
                <li>Open a compatible NFC-writing app (e.g. NFC Tools, NXP Tools).</li>
                <li>Choose <strong>Write</strong> &gt; <strong>Add a record</strong> &gt; <strong>URL / URI</strong>.</li>
                <li>Paste your permanent card URL above.</li>
                <li>Choose <strong>Write</strong> and hold your blank card to your phone.</li>
                <li>Scan the physical card to confirm it opens your profile.</li>
              </ol>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200/90 space-y-1">
                <p>If your card currently opens the BaddieLink homepage, it's programmed with the generic homepage URL — you must <strong>rewrite</strong> it with your unique card URL above. The homepage URL does not identify your card.</p>
                <p>Registration on the website does not write the NFC chip. Web NFC and iPhone browser writing are not reliable — use a dedicated NFC app. Don't permanently lock the tag while testing.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/dashboard?tab=mycards"><Button>Go to My Cards</Button></Link>
              <Button variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10" onClick={() => { setResult(null); const key = crypto.randomUUID?.() || Math.random().toString(36); setDraft({ idempotency_key: key }); sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ idempotency_key: key })); }}>Register another</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
              <Label htmlFor="reg-profile">Profile this card points to</Label>
              <select id="reg-profile" value={draft.profile_id || ''} onChange={e => persist({ profile_id: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                <option value="">Choose a profile…</option>
                {profiles.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}{p.display_name ? ` — ${p.display_name}` : ''}</option>)}
              </select>
              <p className="text-xs text-white/40">You can switch this later without rewriting the chip, as long as the permanent link stays the same.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
              <Label htmlFor="reg-nick">Card nickname (optional)</Label>
              <Input id="reg-nick" value={draft.nickname || ''} onChange={e => persist({ nickname: e.target.value.slice(0, 80) })} placeholder="e.g. Pink keychain" className="bg-white/5 border-white/10" />
              <p className="text-xs text-white/40">Only you see this nickname. It helps you tell your cards apart.</p>
            </div>
            {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
            <Button type="submit" disabled={submitting} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Nfc className="w-4 h-4" />} Register my card
            </Button>
            <p className="text-xs text-white/40">No charge, no order, no shipment. This registers a card you already own.</p>
          </form>
        )}
      </section>
    </main>
  );
}