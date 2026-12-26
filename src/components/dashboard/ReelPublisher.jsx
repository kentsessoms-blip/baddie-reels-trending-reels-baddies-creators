import React, { useEffect, useState } from 'react';
import { CalendarClock, Check, Clipboard, Download, Film, Plus, Save, Share2, Trash2, Upload, AlertCircle } from 'lucide-react';
import { ACCEPT_VIDEO, MAX_DRAFTS, SOCIAL_CHANNELS, normalizePost, toggleChannel, validateVideo, validSchedule, mediaWarnings, channelCaption, postManifest, scopeFor } from '@/lib/reelPublisher.mjs';
import { listDrafts, saveDraft, removeDraft } from '@/lib/reelPublisherStorage.mjs';

const section='min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5';
const field='mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white';
const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';
const empty=()=>normalizePost({});
function download(blob,name) {
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function localTime(date){return new Date(date).toLocaleString();}
export default function ReelPublisher({brand,profile,user,onDirty=()=>{},onOpenTab}) {
  const scope=scopeFor(brand,user?.id,profile?.id);
  const accent=brand==='Baddie'?'text-fuchsia-300':'text-red-300';
  const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold text-white disabled:opacity-40 '+(brand==='Baddie'?'bg-fuchsia-600 hover:bg-fuchsia-500':'bg-red-600 hover:bg-red-500');
  const [draft,setDraft]=useState(empty),[file,setFile]=useState(null),[id,setId]=useState(null),[rows,setRows]=useState([]);
  const [preview,setPreview]=useState(''),[meta,setMeta]=useState({}),[previewError,setPreviewError]=useState('');
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[failure,setFailure]=useState(''),[deleteId,setDeleteId]=useState(null),[dirty,setLocalDirty]=useState(false);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{let alive=true;listDrafts(scope).then(r=>{if(alive)setRows(r);}).catch(()=>{if(alive)setFailure('Local storage is unavailable. You can still prepare and download a posting kit.');}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[scope]);
  useEffect(()=>{setMeta({});setPreviewError('');if(!file){setPreview('');return;}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
  function markDirty(value){setLocalDirty(value);onDirty(value);}
  function change(patch){setNotice('');setFailure('');setDraft(d=>normalizePost({...d,...patch}));markDirty(true);}
  function chooseFile(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;const error=validateVideo(f);if(error){setFailure(error);return;}setFailure('');setNotice('Video selected. It remains on this device.');setFile(f);markDirty(true);}
  const scheduleOK=validSchedule(draft.schedule);
  const exportOK=!!file && !validateVideo(file) && draft.rights && draft.destinations.length>0 && scheduleOK;
  const saveOK=!!file && !validateVideo(file) && scheduleOK;
  async function save(){
    if(!saveOK||busy)return;
    setBusy(true);setNotice('');setFailure('');
    try{const nextId=id||crypto.randomUUID();const stored=await saveDraft(scope,{id:nextId,draft:normalizePost(draft),file});setId(stored.id);setRows(old=>[stored,...old.filter(x=>x.id!==stored.id)]);markDirty(false);setNotice('Posting draft saved on this device. No video was uploaded or scheduled.');}
    catch(e){setFailure(e?.name==='QuotaExceededError'?'This device is out of storage. Delete an old draft or export your posting kit.':(e?.message||'Could not save draft.'));}
    finally{setBusy(false);}
  }
  function canReplace(){return !dirty||window.confirm('Discard unsaved changes to this draft?');}
  function open(row){if(!canReplace())return;setId(row.id);setFile(row.file);setDraft(normalizePost(row.draft));setNotice('Draft opened.');setFailure('');markDirty(false);}
  function reset(){if(!canReplace())return;setId(null);setFile(null);setDraft(empty());setNotice('New draft ready.');setFailure('');markDirty(false);}
  async function erase(rowId){setBusy(true);setFailure('');setNotice('');try{await removeDraft(scope,rowId);setRows(old=>old.filter(x=>x.id!==rowId));if(id===rowId){setId(null);setFile(null);setDraft(empty());markDirty(false);}setNotice('Local draft deleted.');}catch(e){setFailure(e?.message||'Could not delete draft.');}finally{setDeleteId(null);setBusy(false);}}
  async function copy(text){setFailure('');try{await navigator.clipboard.writeText(text);setNotice('Caption copied.');}catch{setFailure('Clipboard unavailable. Select and copy the caption manually.');}}
  function exportKit(){try{const manifest=postManifest(draft,brand,file);download(new Blob([JSON.stringify(manifest,null,2)],{type:'application/json'}),'cross-post-plan.json');setNotice('Posting plan downloaded. Download the original video separately. No posts were created.');}catch(e){setFailure(e.message);}}
  async function shareFile(){if(!exportOK)return;setFailure('');try{
    if(!navigator.canShare?.({files:[file]})||!navigator.share){setFailure('File sharing is not supported here. Download the video and use the destination app.');return;}
    await navigator.share({files:[file],title:draft.title||file.name,text:draft.caption});setNotice('Share menu completed. Check your chosen social app to confirm publication.');
  }catch(e){if(e?.name!=='AbortError')setFailure('Sharing could not complete. Download the video instead.');}}
  return <div className="min-w-0 space-y-4">
    <section className={section}>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Share2 className={'h-8 w-8 shrink-0 '+accent}/><div><h1 className="text-2xl font-bold">Cross-post Reels</h1><p className="text-sm text-white/60">Prepare once. Share to your social channels.</p></div></div><button type="button" className={secondary} onClick={reset} disabled={busy}><Plus className="h-4 w-4"/>New draft</button></div>
      <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3 text-sm text-amber-100"><strong>Manual publishing workspace.</strong> Connected-account publishing and automatic scheduling are not active. Your original files stay on this device. You can prepare, save, download and share your own content; nothing posts automatically.</p>
    </section>
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className={section}>
        <h2 className="font-bold">Original video</h2>
        <div className="mt-3 mx-auto max-w-[240px] rounded-xl border border-white/10 bg-black/70 overflow-hidden aspect-[9/16] grid place-items-center">
          {preview?<video key={preview} src={preview} controls playsInline preload="metadata" className="h-full w-full object-contain" aria-label="Original reel preview"
          onLoadedMetadata={e=>{const v=e.currentTarget;setMeta({width:v.videoWidth,height:v.videoHeight,duration:v.duration});}}
          onError={()=>setPreviewError('This browser cannot play the selected file. Try an H.264 MP4.')}/>:<div className="text-center p-4"><Film className={'mx-auto h-10 w-10 '+accent}/><p className="mt-3 text-sm text-white/55">Choose an original MP4, MOV or WebM video.</p></div>}
        </div>
        <label className={'mt-3 flex cursor-pointer w-full items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold border border-white/20 hover:bg-white/10 focus-within:ring-2 '+accent}><Upload className="h-4 w-4"/>{file?'Replace video':'Choose video'}<input aria-label="Choose original video" className="sr-only" type="file" accept={ACCEPT_VIDEO} onChange={chooseFile} disabled={busy}/></label>
        {file&&<p className="mt-2 break-all text-xs text-white/60">{file.name} · {(file.size/1024/1024).toFixed(1)} MB{meta.duration>0?' · '+Math.round(meta.duration)+'s':''}</p>}
        <p className="mt-2 text-xs text-white/50">Max 100 MB per file. Preview only; no conversion or upload.</p>
        {[previewError,...mediaWarnings(meta)].filter(Boolean).map(w=><p key={w} className="mt-2 text-xs text-amber-200">{w}</p>)}
      </section>
      <section className={section}>
        <h2 className="font-bold">Post details</h2>
        <label className="mt-3 block text-sm">Title<input className={field} maxLength={100} value={draft.title} onChange={e=>change({title:e.target.value})} placeholder="Name this reel"/></label>
        <label className="mt-3 block text-sm">Caption and hashtags<textarea className={field+' min-h-32 resize-y'} maxLength={2200} value={draft.caption} onChange={e=>change({caption:e.target.value})} placeholder="What's your story?"/></label>
        <div className="mt-1 flex justify-between gap-2 text-xs text-white/50"><span>{draft.caption.length}/2200</span><button type="button" className={'flex items-center gap-1 '+accent} onClick={()=>copy(draft.caption)} disabled={!draft.caption}><Clipboard className="h-3 w-3"/>Copy caption</button></div>
        <label className="mt-4 block text-sm"><CalendarClock className="mr-2 inline h-4 w-4"/>Planned posting time<input type="datetime-local" className={field} value={draft.schedule} onChange={e=>change({schedule:e.target.value})} aria-invalid={!scheduleOK}/></label>
        <p className="mt-2 text-xs text-white/50">Optional. Time is local to this device. This is a calendar plan, not an automated publish job.</p>
        {!scheduleOK&&<p className="mt-2 text-xs text-amber-200" role="alert">Choose a future time, or clear it.</p>}
        <label className="mt-4 flex items-start gap-2 rounded-lg border border-white/10 p-3 text-sm"><input className="mt-1 h-4 w-4" type="checkbox" checked={draft.rights} onChange={e=>change({rights:e.target.checked})}/>I own this video or have permission to publish its video and audio on my selected platforms.</label>
      </section>
    </div>
    <section className={section}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Social destinations</h2><span className={'text-sm '+accent}>{draft.destinations.length}/6 selected</span></div>
      <p className="mt-1 text-xs text-white/50">Six priority posting integrations. Each requires separate approval and authorization; all are currently manual.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{SOCIAL_CHANNELS.map(c=>{const selected=draft.destinations.includes(c.id);return <div key={c.id} className={'min-w-0 rounded-xl border '+(selected?'border-white/30 bg-white/5':'border-white/10')}>
        <button type="button" aria-pressed={selected} onClick={()=>{setDraft(old=>toggleChannel(old,c.id));markDirty(true);setNotice('');}} className="w-full flex min-h-20 items-start gap-2 p-3 text-left"><span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-xs font-bold">{c.initials}</span><span className="min-w-0 flex-1"><strong className="block text-sm">{c.label}</strong><small className="block mt-1 text-xs text-white/55">{c.note}</small><small className="block mt-1 text-xs text-amber-200">Not connected</small></span>{selected&&<Check className={'h-5 w-5 shrink-0 '+accent}/>}</button>
        {selected&&<div className="p-3 pt-0"><label className="block text-xs text-white/70">Optional custom caption<textarea className={field+' min-h-16'} maxLength={2200} value={draft.variants[c.id]} onChange={e=>change({variants:{...draft.variants,[c.id]:e.target.value}})} placeholder="Leave blank to use main caption"/></label><button type="button" className={'mt-2 flex items-center gap-1 text-xs '+accent} onClick={()=>copy(channelCaption(draft,c.id))}><Clipboard className="h-3 w-3"/>Copy {c.label} caption</button></div>}
      </div>;})}</div>
      <p className="mt-3 text-xs text-white/50">Other live-stream destinations are separate: support for recorded-video posting must be verified individually.</p>
    </section>
    <section className={section}>
      <h2 className="font-bold">Save and share</h2><p className="mt-1 text-sm text-white/60">Save a private device draft or export the video and posting plan for manual publishing.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={primary} onClick={save} disabled={!saveOK||busy}><Save className="h-4 w-4"/>{busy?'Working…':'Save draft'}</button><button type="button" className={secondary} disabled={!exportOK||busy} onClick={exportKit}><Download className="h-4 w-4"/>Export posting plan</button><button type="button" className={secondary} disabled={!file||busy} onClick={()=>download(file,file.name)}><Download className="h-4 w-4"/>Download video</button><button type="button" className={secondary} disabled={!exportOK||busy} onClick={shareFile}><Share2 className="h-4 w-4"/>Share manually</button></div>
      {!exportOK&&<p className="mt-3 text-xs text-white/50">To export or share a posting plan: select an original video, choose at least one destination, confirm publishing rights, and correct any planned time.</p>}
      {notice&&<p role="status" className="mt-3 text-sm text-emerald-200">{notice}</p>}
      {failure&&<p role="alert" className="mt-3 flex items-start gap-2 text-sm text-amber-200"><AlertCircle className="h-4 w-4 shrink-0 mt-0.5"/>{failure}</p>}
    </section>
    <section className={section}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">Content calendar & drafts</h2><span className="text-xs text-white/50">{rows.length}/{MAX_DRAFTS} device drafts</span></div>
      <p className="mt-1 text-xs text-white/50">Stored on this browser for your profile, not synced across devices. Clear your drafts on a shared device.</p>
      {loading?<p className="mt-3 text-sm text-white/60">Loading drafts…</p>:rows.length===0?<p className="mt-3 text-sm text-white/60">No saved drafts yet.</p>:<ul className="mt-3 space-y-2">{[...rows].sort((a,b)=>{const x=a.draft.schedule||'9999',y=b.draft.schedule||'9999';return x.localeCompare(y)||b.updatedAt-a.updatedAt;}).map(row=><li key={row.id} className="rounded-lg border border-white/10 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0 flex-1"><p className="font-semibold break-words">{row.draft.title||row.file.name}</p><p className="text-xs text-white/55">{row.draft.schedule?('Planned '+localTime(row.draft.schedule)):'Unscheduled'} · {row.draft.destinations.length} destinations · Not published</p></div><button type="button" className={secondary} disabled={busy} onClick={()=>open(row)}>Open</button><button type="button" aria-label={'Delete draft '+(row.draft.title||row.file.name)} className={secondary} disabled={busy} onClick={()=>setDeleteId(row.id)}><Trash2 className="h-4 w-4"/></button></div>
        {deleteId===row.id&&<div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span>Delete this local draft?</span><button className={secondary} type="button" onClick={()=>erase(row.id)} disabled={busy}>Delete</button><button className={secondary} type="button" onClick={()=>setDeleteId(null)} disabled={busy}>Cancel</button></div>}
      </li>)}</ul>}
    </section>
    <section className={section}><h2 className="font-bold">Planned Pro & Elite allowances</h2><div className="mt-3 grid gap-2 sm:grid-cols-2"><div className="rounded-xl border border-white/10 p-3"><strong>Pro: 30 reels / month</strong><p className="mt-1 text-xs text-white/55">Proposed publishing allowance.</p></div><div className="rounded-xl border border-white/10 p-3"><strong>Elite: 100 reels / month</strong><p className="mt-1 text-xs text-white/55">Proposed publishing allowance.</p></div></div><p className="mt-2 text-xs text-white/50">These limits are a planning preview. No credits, quotas or subscription are charged here. Auto-publishing, real metrics, AI captions and video conversion require additional integrations.</p><button type="button" className={'mt-3 text-sm font-semibold '+accent} onClick={()=>onOpenTab('pro')}>View current membership →</button></section>
  </div>;
}
