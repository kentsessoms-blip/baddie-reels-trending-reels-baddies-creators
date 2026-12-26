import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import useMobileRefresh from '@/hooks/useMobileRefresh';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { cardTapUrl } from '@/lib/profileUrl';
import NfcReplacementControl from './NfcReplacementControl';
import { Nfc, Copy, Power, PowerOff, ExternalLink, Loader2, Plus, CheckCircle2 } from 'lucide-react';

const STATUS = {
  active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  disabled: 'bg-white/10 text-white/50 border-white/15',
  lost: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  replaced: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};
const PROG = { url_ready: 'URL ready — not yet written', user_confirmed: 'Tap confirmed by you' };

export default function MyCardsPanel({ user }) {
  const [cards, setCards] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [busy, setBusy] = useState(null);
  const [testResult, setTestResult] = useState({});

  const load = async () => {
    try {
      const list = await base44.entities.NfcCard.filter({ owner_id: user.id }, '-created_date', 100);
      setCards(Array.isArray(list) ? list : list?.items || []);
    } catch { setCards([]); }
  };
  useMobileRefresh(load, !!user?.id);
  useEffect(() => {
    if (!user?.id) return;
    load();
    base44.entities.BaddieProfile.filter({ created_by_id: user.id }).then(setProfiles).catch(() => {});
  }, [user?.id]);

  const run = async (card_id, action, value, msg) => {
    setBusy(card_id + ':' + action);
    try {
      const { data } = await base44.functions.invoke('manageBaddieLink', { card_id, action, value });
      if (data.error) throw new Error(data.error);
      if (action === 'test_link') { setTestResult(r => ({ ...r, [card_id]: data.profile_url || 'ok' })); }
      else { await load(); if (msg) toast({ title: msg }); }
    } catch (e) { toast({ title: e.response?.data?.error || e.message || 'Update failed', variant: 'destructive' }); }
    finally { setBusy(null); }
  };

  const copy = async (url) => { try { await navigator.clipboard.writeText(url); toast({ title: 'Link copied' }); } catch { toast({ title: 'Copy failed', variant: 'destructive' }); } };
  const profileName = (id) => { const p = profiles.find(p => p.id === id); return p ? `@${p.username}` : '—'; };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold flex items-center gap-2"><Nfc className="w-5 h-5 text-fuchsia-400" /> My NFC Devices</h2>
          <Link to="/dashboard?tab=identity" className="text-xs text-fuchsia-300 underline">View permanent Member ID</Link><p className="text-sm text-white/60 mt-1">Each product has its own device ID. Pause, report a lost product or request a replacement while keeping your permanent Member ID.</p>
        </div>
        <Link to="/register-card"><Button className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500"><Plus className="w-4 h-4" /> Activate a card</Button></Link>
      </div>

      {cards === null ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : cards.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <Nfc className="w-10 h-10 text-white/20 mx-auto" />
          <p className="text-white/50 text-sm mt-3">No cards yet. Activate a card you bought from BaddieLink, or register a blank NFC tag you own.</p>
          <Link to="/register-card"><Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500"><Plus className="w-4 h-4" /> Activate a card</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map(c => {
            const url = cardTapUrl(c.card_code);
            const isBusy = (a) => busy === c.id + ':' + a;
            return (
              <article key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{c.nickname || 'My Baddie Card'}</p>
                    <p className="font-mono text-xs text-fuchsia-400">{c.card_code}</p>
                    <p className="text-xs text-white/50 mt-1">Profile: {profileName(c.assigned_profile_id)}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-medium ${STATUS[c.status] || ''}`}>{c.status}</span>
                    {c.registration_source === 'self_registered' && <span className="px-2 py-0.5 rounded-md border text-[10px] font-medium bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30">Self-registered</span>}
                    <span className="px-2 py-0.5 rounded-md border text-[10px] font-medium bg-white/10 text-white/60 border-white/15">{PROG[c.programming_state] || 'URL ready'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 text-[11px] text-white/70 bg-black/40 border border-white/10 rounded-lg px-2 py-1.5 break-all">{url}</code>
                  <Button size="icon" variant="ghost" onClick={() => copy(url)} aria-label="Copy link"><Copy className="w-4 h-4" /></Button>
                  <a href={url} target="_blank" rel="noreferrer"><Button size="icon" variant="ghost" aria-label="Open link"><ExternalLink className="w-4 h-4" /></Button></a>
                </div>

                <div className="flex flex-wrap gap-2">
                  {c.status === 'active' && <Button size="sm" variant="outline" onClick={() => run(c.id, 'disable', null, 'Device deactivated')} disabled={!!busy} className="bg-transparent border-white/15 text-white hover:bg-white/10"><PowerOff className="w-3.5 h-3.5" /> Deactivate</Button>}
                  {c.status === 'disabled' && <Button size="sm" onClick={() => run(c.id, 'enable', null, 'Card reactivated')} disabled={!!busy}><Power className="w-3.5 h-3.5" /> Reactivate</Button>}
                  <Button size="sm" variant="outline" onClick={() => run(c.id, 'test_link', null)} disabled={isBusy('test_link')} className="bg-transparent border-white/15 text-white hover:bg-white/10">{isBusy('test_link') ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />} Test link</Button>
                  {c.programming_state !== 'user_confirmed' && <Button size="sm" variant="outline" onClick={() => run(c.id, 'confirm_tap', null, 'Tap marked as confirmed by you')} disabled={!!busy} className="bg-transparent border-white/15 text-white hover:bg-white/10"><CheckCircle2 className="w-3.5 h-3.5" /> I confirmed a tap</Button>}
                </div>

                <NfcReplacementControl card={c} onReload={load} />
                {testResult[c.id] && <p role="status" className="text-xs text-emerald-300">Routing check: resolves to {testResult[c.id]}</p>}

                {profiles.length > 1 && (c.status === 'active' || c.status === 'disabled') && (
                  <div className="flex items-center gap-2">
                    <label htmlFor={`reassign-${c.id}`} className="text-xs text-white/50">Target profile</label>
                    <select id={`reassign-${c.id}`} value={c.assigned_profile_id || ''} onChange={e => run(c.id, 'reassign', e.target.value, 'Target profile updated')} disabled={!!busy} className="bg-white/5 border border-white/10 rounded-lg text-xs px-2 py-1.5 text-white/70 max-w-[200px]">
                      {profiles.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}</option>)}
                    </select>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}