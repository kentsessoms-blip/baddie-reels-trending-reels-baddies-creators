import React,{useEffect,useState} from 'react';
import { base44 } from '@/api/base44Client';
import { Search, RefreshCw, Package } from 'lucide-react';
const btn='rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';
const labels={card:'Standard NFC card',keychain:'NFC keychain',wristband:'NFC wristband',metal_card:'Premium metal card'};
async function call(action,params={}) {const {data}=await base44.functions.invoke('manageNfcReplacement',{action,...params});if(data?.error)throw new Error(data.error);return data;}
export default function AdminNfcReplacementPanel(){
  const [items,setItems]=useState(null),[query,setQuery]=useState(''),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const load=async()=>{setError('');try{const d=await call('admin_list');setItems(d.items||[]);}catch(e){setError(e.response?.data?.error||e.message||'Queue unavailable.');}};
  useEffect(()=>{load();},[]);
  const lookup=async e=>{e.preventDefault();setBusy(true);setError('');setResult(null);try{setResult(await call('admin_lookup',{member_id:query}));}catch(e){setError(e.response?.data?.error||e.message);}finally{setBusy(false);}};
  const review=async id=>{setBusy(true);setError('');try{await call('admin_review',{card_id:id});await load();}catch(e){setError(e.response?.data?.error||e.message);}finally{setBusy(false);}};
  return <section className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
    <h2 className="font-bold flex items-center gap-2"><Package className="h-5 w-5"/>Member ID & NFC replacements</h2>
    <p className="text-xs text-white/60">Find an account by its permanent ID or original legacy number. Requests are support records, not paid orders. Never use a Member ID alone to authenticate or transfer a device.</p>
    <form className="flex flex-wrap items-end gap-2" onSubmit={lookup}><label className="text-xs flex-1 min-w-[180px]">Member ID<input required className="mt-1 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 font-mono text-sm" placeholder="BB-… / BL-… / M12345678" value={query} onChange={e=>setQuery(e.target.value)}/></label><button className={btn} disabled={busy||!query.trim()} type="submit"><Search className="inline mr-1 h-4 w-4"/>Find member</button></form>
    {result&&(!result.found?<p role="status" className="text-sm text-white/60">No member found.</p>:<div className="rounded-xl border border-white/10 p-3 text-sm"><strong className="break-all">{result.member_id}</strong><p className="text-xs text-white/55">Legacy: {result.legacy_number} · {result.username?'@'+result.username:'No profile'}</p><h3 className="mt-3 font-semibold">Owned devices</h3>{result.devices.length?result.devices.map(c=><p key={c.id} className="mt-1 text-xs break-all">{c.card_code} · {c.status} · {c.request_status==='none'?'No replacement request':c.request_status}</p>):<p className="text-xs text-white/55">No owned devices found.</p>}</div>)}
    <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Replacement review queue</h3><button type="button" className={btn} onClick={load} disabled={busy}><RefreshCw className="inline mr-1 h-4 w-4"/>Refresh</button></div>
    {items===null?<p className="text-sm text-white/55">Loading requests…</p>:!items.length?<p className="text-sm text-white/55">No open replacement requests.</p>:<ul className="space-y-2">{items.map(c=><li key={c.id} className="rounded-lg border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2"><div className="min-w-0 flex-1"><p className="font-mono text-sm break-all">{c.member_id}</p><p className="text-xs text-white/60">{c.card_code} · {labels[c.requested_product]||c.requested_product} · {c.request_status}</p></div>{c.request_status==='requested'&&<button className={btn} type="button" disabled={busy} onClick={()=>review(c.id)}>Mark reviewed</button>}</li>)}</ul>}
    {items?.length===100&&<p className="text-xs text-white/50">Showing the latest 100 open requests.</p>}
    {error&&<p role="alert" className="text-sm text-amber-200">{error}</p>}
  </section>;
}
