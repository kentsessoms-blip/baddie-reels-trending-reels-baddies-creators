import React, { useState } from 'react';
import { Radio, Check, Download, Calendar, Lock, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import LiveCameraPreview from './LiveCameraPreview';
import { DEFAULT_DRAFT, DESTINATIONS, LIVE_PACKAGES, normalizeDraft, toggleDestination, exportDraft, safeHttps, estimateLiveCredits } from '@/lib/liveStudioPlanner';
const field = "mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white";
const tile = "rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5";
export default function LiveStudioPanel({ profile, brand = 'BadBoy', onOpenTab }) {
  const baddie = brand === 'Baddie';
  const accent = baddie ? 'text-fuchsia-300' : 'text-red-300';
  const accentBg = baddie ? 'bg-fuchsia-600 hover:bg-fuchsia-500' : 'bg-red-600 hover:bg-red-500';
  const key = `live-studio-draft:v1:${brand}:${profile?.id || 'local'}`;
  const [draft, setDraft] = useState(() => { try { return normalizeDraft(JSON.parse(localStorage.getItem(key) || 'null') || DEFAULT_DRAFT); } catch { return normalizeDraft(DEFAULT_DRAFT); } });
  const [notice,setNotice] = useState('');
  const change = changes => { setNotice(''); setDraft(d => normalizeDraft({...d,...changes})); };
  const max = LIVE_PACKAGES[draft.plan].destinations;
  const valid = !draft.pinnedUrl || !!safeHttps(draft.pinnedUrl);
  function save() {
    if (!valid) { setNotice('Enter a valid HTTPS pinned link or leave it blank.'); return; }
    try { localStorage.setItem(key, JSON.stringify(draft)); setNotice('Draft saved on this device.'); } catch {setNotice('This browser could not store the draft. Download it instead.');}
  }
  function download() {
    if (!valid) { setNotice('Enter a valid HTTPS pinned link or leave it blank.'); return; }
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportDraft(draft,brand),null,2)],{type:'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = brand.toLowerCase()+'-live-plan.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    setNotice('Broadcast plan downloaded. No stream was started.');
  }
  return <div className="min-w-0 space-y-4">
    <section className={tile}>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Radio className={`h-8 w-8 ${accent}`} /><div><h1 className="text-2xl font-bold">{brand} Live Studio</h1><p className="text-sm text-white/60">One broadcast. Multiple audiences.</p></div></div><span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-200">Setup preview</span></div>
      <p className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white/75"><strong>Streaming is not connected yet.</strong> Plan your broadcasts and test your camera locally. Social destinations require provider credentials and approval. No public stream, payment or post is created here.</p>
    </section>
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <LiveCameraPreview format={draft.format}/>
      <section className={tile}><h2 className="font-bold">Broadcast details</h2>
        <div className="mt-3 space-y-3">
          <label className="block text-sm">Title<input className={field} value={draft.title} maxLength={100} onChange={e=>change({title:e.target.value})} placeholder="Name your show"/></label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm">Format<select className={field} value={draft.format} onChange={e=>change({format:e.target.value})}><option value="landscape">Landscape (16:9)</option><option value="portrait">Portrait (9:16)</option></select></label>
            <label className="block text-sm">Duration (minutes)<input className={field} type="number" min={5} max={240} value={draft.minutes} onChange={e=>change({minutes:e.target.value})}/></label>
          </div>
          <label className="block text-sm">Audience<select className={field} value={draft.audience} onChange={e=>change({audience:e.target.value})}><option value="public">Public broadcast</option><option value="members">Members-only (planned)</option></select></label>
          {draft.audience === 'members' && <p className="text-xs text-amber-200"><Lock className="mr-1 inline h-3 w-3"/>External simulcast is disabled for members-only content. Paid access still needs payment and playback verification.</p>}
        </div>
      </section>
    </div>
    <section className={tile}><h2 className="font-bold">Select social channels</h2><p className="mt-1 text-sm text-white/60">These are planned destinations, not connected accounts. Proposed live packages; current billing is unchanged.</p>
      <label className="mt-3 block text-sm">Preview package<select className={field} value={draft.plan} onChange={e=>change({plan:e.target.value})}>{Object.entries(LIVE_PACKAGES).map(([id,p])=><option key={id} value={id}>{p.label} · ${p.price}/mo · up to {p.destinations} social channels</option>)}</select></label>
      <div className="mt-3 flex flex-wrap justify-between gap-1 text-sm"><span>{draft.destinations.length} of {max} social channels selected</span><span className={accent}>{draft.minutes * draft.destinations.length} planned destination-minutes</span></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{DESTINATIONS.map(d=>{
        const selected=draft.destinations.includes(d.id), disabled=draft.audience==='members'||(!selected&&draft.destinations.length>=max);
        return <button key={d.id} type="button" aria-pressed={selected} disabled={disabled} onClick={()=>{setNotice('');setDraft(old=>toggleDestination(old,d.id));}} className={`flex min-h-16 items-center gap-3 rounded-xl border p-3 text-left transition disabled:opacity-45 ${selected?'border-white/40 bg-white/10':'border-white/10 hover:bg-white/5'}`}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-xs font-bold">{d.initials}</span><span className="min-w-0 flex-1"><strong className="block text-sm">{d.label}</strong><small className="block text-xs text-white/55">{d.note}</small></span>{selected&&<Check className={`h-5 w-5 shrink-0 ${accent}`}/>}</button>;
      })}</div>
      {draft.format === 'landscape' && draft.destinations.some(i=>i==='tiktok'||i==='instagram') && <p className="mt-3 text-sm text-amber-200">TikTok and Instagram work best in portrait. Dual-format streaming needs a separate encoding pipeline.</p>}
      <p className="mt-3 text-xs text-white/50">Proposed estimate: {estimateLiveCredits(draft)} credits ({'$'}{'$'}{(estimateLiveCredits(draft)/100).toFixed(2)}) for this broadcast, at 5 credits/minute plus 4 credits/minute per external destination. Viewer delivery and recording costs are separate. No credits are deducted.</p>
    </section>
    <section className={tile}><h2 className="font-bold">Pinned Book / Shop link</h2><p className="mt-1 text-sm text-white/60">Prepare a link to your product, booking, or tip page for the show.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-sm">Link label<input className={field} value={draft.pinnedLabel} onChange={e=>change({pinnedLabel:e.target.value})} placeholder="Book me" maxLength={60}/></label><label className="text-sm">HTTPS link<input className={field} value={draft.pinnedUrl} onChange={e=>change({pinnedUrl:e.target.value})} placeholder="https://…" type="url" aria-invalid={!valid}/></label></div>
      {!valid && <p role="alert" className="mt-2 text-sm text-amber-200">Use a valid HTTPS URL with no embedded credentials.</p>}
      {draft.pinnedLabel && valid && safeHttps(draft.pinnedUrl) && <div className="mt-3 rounded-lg border border-white/15 p-3 text-sm"><span className="text-white/50">Link preview: </span><strong>{draft.pinnedLabel}</strong></div>}
      <p className="mt-3 text-xs text-white/50">The link is part of your draft; it is not posted to external channels automatically.</p>
    </section>
    <section className={tile}><h2 className="font-bold">Creator earnings</h2><p className="mt-2 text-sm text-white/65">Separate your direct creator earnings from gifts, ads and subscriptions paid by social platforms. Paid memberships, tips during live streams and replay access need verified payments before activation.</p><div className="mt-3 flex flex-wrap gap-2">{baddie?<Link to="/creator/earnings" className={`inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-3 text-sm font-semibold ${accent}`}>Creator earnings <ArrowUpRight className="h-4 w-4"/></Link>:<button type="button" onClick={()=>onOpenTab('economy')} className={`rounded-lg border border-white/15 px-3 py-3 text-sm font-semibold ${accent}`}>Creator economy</button>}<button type="button" onClick={()=>onOpenTab(baddie?'bookings':'business')} className="rounded-lg border border-white/15 px-3 py-3 text-sm font-semibold">Manage bookings / offers</button></div></section>
    <section className={tile}><div className="flex flex-wrap gap-2"><button type="button" onClick={save} disabled={!valid} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-40 ${accentBg}`}><Calendar className="h-4 w-4"/>Save broadcast draft</button><button type="button" onClick={download} disabled={!valid} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 text-sm font-semibold disabled:opacity-40"><Download className="h-4 w-4"/>Download plan</button></div>{notice&&<p role="status" className="mt-3 text-sm text-white/80">{notice}</p>}<p className="mt-2 text-xs text-white/50">Drafts are stored on this device only. They do not schedule a public broadcast.</p></section>
  </div>;
}

