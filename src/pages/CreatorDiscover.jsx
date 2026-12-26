import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BadgeCheck, Compass, Film, Flame, MapPin, Radio, Search, Sparkles, UsersRound, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { COUNTRY_OPTIONS, SHOWCASE_CATEGORIES, SHOWCASE_CATEGORY_LABELS } from '@/lib/showcaseOptions';
import { loadCreatorDirectory, filterCreatorCards } from '@/lib/creatorDiscover.mjs';
import DiscoverCreatorCard from '@/components/discover/DiscoverCreatorCard';

const EMPTY={country:'',scope:'all',place:'',category:'',verified:false,sort:'featured'};
const CHIPS=['lifestyle','fitness','gaming','music','fashion_beauty','entrepreneur','travel','automotive','podcast','nightlife','tech','sports'];
const input='w-full min-h-11 rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/45';
const chip='min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition';
export default function CreatorDiscover() {
  const brand="Baddie", isBaddie=brand==='Baddie', site=isBaddie?'BaddieLink':'BadBoy.bio';
  const {user,isAuthenticated}=useAuth();
  const [draft,setDraft]=useState(EMPTY),[applied,setApplied]=useState(EMPTY),[text,setText]=useState(''),[mode,setMode]=useState('all');
  const [page,setPage]=useState(1);
  const accent=isBaddie?'text-fuchsia-300':'text-red-300';
  const fill=isBaddie?'bg-fuchsia-600 hover:bg-fuchsia-500':'bg-red-600 hover:bg-red-500';
  const active=isBaddie?'border-fuchsia-400 bg-fuchsia-500/20 text-white':'border-red-400 bg-red-500/20 text-white';
  const watch=isBaddie?'/reels':'/vibes';
  useEffect(()=>{const before=document.title;document.title='Discover creators | '+site;return()=>{document.title=before;};},[site]);
  const directory=useQuery({queryKey:['creator-discover',brand,user?.id||'guest',applied],queryFn:()=>loadCreatorDirectory((name,args)=>base44.functions.invoke(name,args),applied),retry:false,staleTime:0,refetchOnWindowFocus:true});
  // The trending endpoint measures platform activity; no invented audience or live counters.
  const trending=useQuery({queryKey:['creator-discover-trending',brand,user?.id||'guest'],queryFn:async()=>{const r=await base44.functions.invoke('getTrendingCreators',{limit:16});if(!Array.isArray(r.data?.items))throw Error('Unavailable');return r.data;},enabled:mode==='trending',retry:false,staleTime:0,refetchOnWindowFocus:true});
  const query=mode==='trending'?trending:directory;
  const results=useMemo(()=>filterCreatorCards(query.data?.items,{text,category:mode==='trending'?'':applied.category,verified:mode==='trending'?false:applied.verified}),[query.data,text,applied,mode]);
  function setCategory(category){setMode('all');setDraft(d=>({...d,category}));setApplied(a=>({...a,category}));setPage(1);}
  function apply(e){e.preventDefault();setMode('all');setApplied({...draft});setPage(1);}
  function clear(){setDraft(EMPTY);setApplied(EMPTY);setText('');setMode('all');setPage(1);}
  function switchMode(next){setMode(next);setText('');setPage(1);if(next==='newest'||next==='all'){const sort=next==='newest'?'newest':'featured';setDraft(d=>({...d,sort}));setApplied(a=>({...a,sort}));}}
  return <div className="min-h-screen bg-[#0b0a0e] pb-24 text-white">
    <header className="border-b border-white/10 bg-[#0d0c10]"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8"><Link to="/" className="text-lg font-black tracking-tight">{site}</Link><nav aria-label="Discover navigation" className="flex flex-wrap items-center gap-4 text-sm"><Link to={watch} className="text-white/75 hover:text-white">Reels</Link><Link to="/people/find" className={isBaddie?'text-white/75 hover:text-white':'hidden'}>Find people</Link><Link to={isAuthenticated?'/dashboard':'/login'} className="rounded-full border border-white/20 px-4 py-2">{isAuthenticated?'My Studio':'Log in'}</Link></nav></div></header>
    <main className="mx-auto max-w-7xl space-y-8 px-4 pt-8 sm:px-8 sm:pt-12">
      <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[.07] to-transparent p-6 sm:p-10">
        <div className={'flex items-center gap-2 text-sm font-semibold '+accent}><Compass className="h-5 w-5"/> {brand} Discover</div>
        <h1 className="mt-3 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Find your next <span className={accent}>favorite creator.</span></h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/65">Discover real people who chose to share their profiles. Find creators by interests and location, explore their work, and connect directly.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link to={isAuthenticated?'/dashboard?tab=featured':'/register'} className={'inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold '+fill}>Get listed <ArrowUpRight className="h-4 w-4"/></Link><Link to={watch} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold"><Film className="h-4 w-4"/> Watch reels</Link></div>
      </section>
      <section aria-label="Creator categories">
        <h2 className="mb-3 text-xl font-bold">Browse categories</h2><div className="flex flex-wrap gap-2"><button onClick={()=>setCategory('')} className={chip+' '+(!applied.category?active:'border-white/15 text-white/75 hover:bg-white/10')} type="button">All categories</button>{CHIPS.filter(c=>SHOWCASE_CATEGORIES.includes(c)).map(c=><button type="button" key={c} onClick={()=>setCategory(c)} aria-pressed={applied.category===c} className={chip+' '+(applied.category===c?active:'border-white/15 text-white/75 hover:bg-white/10')}>{SHOWCASE_CATEGORY_LABELS[c]||c}</button>)}</div>
      </section>
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="self-start rounded-2xl border border-white/10 bg-white/[.03] p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-bold"><MapPin className={'h-5 w-5 '+accent}/> Refine your search</h2>
          <form onSubmit={apply} className="mt-4 space-y-4">
            <label className="block space-y-1.5 text-sm"><span>Category</span><select className={input} value={draft.category} onChange={e=>setDraft(d=>({...d,category:e.target.value}))}><option value="">All categories</option>{SHOWCASE_CATEGORIES.map(c=><option key={c} value={c}>{SHOWCASE_CATEGORY_LABELS[c]||c}</option>)}</select></label>
            <label className="block space-y-1.5 text-sm"><span>Country</span><select className={input} value={draft.country} onChange={e=>setDraft(d=>({...d,country:e.target.value}))}><option value="">Worldwide</option>{COUNTRY_OPTIONS.map(c=><option value={c.code} key={c.code}>{c.name}</option>)}</select></label>
            <label className="block space-y-1.5 text-sm"><span>Location type</span><select className={input} value={draft.scope} onChange={e=>setDraft(d=>({...d,scope:e.target.value,place:''}))}><option value="all">Any location</option><option value="state">State / province</option><option value="city">City</option></select></label>
            {draft.scope!=='all'&&<label className="block space-y-1.5 text-sm"><span>{draft.scope==='city'?'City name':'State or province (full name)'}</span><input className={input} value={draft.place} required maxLength={80} onChange={e=>setDraft(d=>({...d,place:e.target.value}))} placeholder={draft.scope==='city'?'e.g. Miami':'e.g. Florida'}/></label>}
            <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-white" checked={draft.verified} onChange={e=>setDraft(d=>({...d,verified:e.target.checked}))}/> Verified creators only</label>
            <button type="submit" className={'min-h-11 w-full rounded-xl text-sm font-bold '+fill}>Apply filters</button><button type="button" onClick={clear} className="w-full rounded-xl border border-white/15 px-3 py-2.5 text-sm">Reset filters</button>
          </form>
          <p className="mt-4 text-xs leading-relaxed text-white/45">Only approved, opted-in public profiles appear. Location filters use only creator-approved locations, never GPS.</p>
        </aside>
        <section className="min-w-0 space-y-4" aria-label="Creator results">
          <div className="flex flex-wrap gap-2" aria-label="Discover tabs">
            {[['all','All creators',UsersRound],['trending','Trending',Flame],['newest','Newly joined',Sparkles],['live','Live now',Radio]].map(([id,label,Icon])=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>switchMode(id)} className={chip+' inline-flex items-center gap-2 '+(mode===id?active:'border-white/15 text-white/75 hover:bg-white/10')}><Icon className="h-4 w-4"/>{label}</button>)}
          </div>
          {mode==='live'?<div className="rounded-2xl border border-white/10 bg-white/[.03] px-5 py-12 text-center"><Radio className={'mx-auto h-10 w-10 '+accent}/><h2 className="mt-3 text-xl font-bold">Live broadcasts are not available yet</h2><p className="mx-auto mt-2 max-w-md text-sm text-white/60">We're preparing native multistreaming. Until real broadcast status is connected, this directory won't show simulated live creators.</p><Link to={isAuthenticated?'/dashboard?tab=broadcast':'/register'} className="mt-4 inline-flex rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold">Explore Live Studio</Link></div>:<>
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-white/45"/><input className={input+' pl-10 pr-10'} aria-label="Search creators by name or handle" placeholder="Search by name or @handle" value={text} maxLength={80} onChange={e=>{setText(e.target.value);setPage(1);}}/>{text&&<button type="button" aria-label="Clear name search" className="absolute right-3 top-3" onClick={()=>{setText('');setPage(1)}}><X className="h-5 w-5"/></button>}</div>
            {mode==='trending'&&<p className="text-sm text-white/55">Ranked by recent on-platform activity. Geographic and category filters apply to All creators and Newly joined, not Trending.</p>}
            {query.isFetching?<div className="rounded-2xl border border-white/10 py-12 text-center text-white/70" role="status">Finding creators…</div>:query.isError?<div className="rounded-2xl border border-white/10 py-12 text-center" role="alert"><p>Could not load creators right now.</p><button type="button" onClick={()=>query.refetch()} className="mt-3 rounded-lg border px-4 py-2">Try again</button></div>:results.length?<>
              <p className="text-sm text-white/60">{results.length} {results.length===1?'creator':'creators'} in this collection</p><div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">{results.slice(0,page*12).map(c=><DiscoverCreatorCard key={c.username.toLowerCase()} card={c} brand={brand}/>)}</div>{results.length>page*12&&<button type="button" onClick={()=>setPage(p=>p+1)} className="mx-auto block rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold">Show more creators</button>}
            </>:<div className="rounded-2xl border border-white/10 bg-white/[.03] px-4 py-12 text-center"><UsersRound className="mx-auto h-9 w-9 text-white/40"/><h2 className="mt-3 text-lg font-bold">{mode==='trending'?'No trending creators yet':'No creators found'}</h2><p className="mt-2 text-sm text-white/60">{query.data?.state==='disabled'?'Discovery is temporarily paused.':text?'Try a different name or handle.':mode==='trending'?'Trending needs real activity before a ranking appears.':'Try a different category or location, or join the directory.'}</p><button type="button" onClick={clear} className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm">Clear filters</button></div>}
            {query.data?.limited&&<p className="text-xs text-white/55">Showing the current approved discovery collection. It may not include every eligible creator.</p>}
          </>}
        </section>
      </div>
      <section className="rounded-2xl border border-white/10 p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-lg font-bold">Want to get discovered?</h2><p className="mt-1 text-sm text-white/60">Basic directory listings are free. Set your category, choose what location to share, and request approval.</p></div><Link to={isAuthenticated?'/dashboard?tab=featured':'/register'} className={'rounded-xl px-5 py-3 text-sm font-bold '+fill}>Join the directory</Link></div></section>
    </main>
  </div>;
}

