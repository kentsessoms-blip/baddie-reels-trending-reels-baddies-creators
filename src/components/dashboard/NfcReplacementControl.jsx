import React,{useState} from 'react';
import { base44 } from '@/api/base44Client';
import { ShieldOff, Package } from 'lucide-react';
const products=[['card','Standard NFC card','$9.99'],['keychain','NFC keychain','$9.99'],['wristband','NFC wristband','$14.99'],['metal_card','Premium metal card','$29.99']];
const btn='min-h-10 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-40';
export default function NfcReplacementControl({card,onReload}) {
  const [confirm,setConfirm]=useState(false),[product,setProduct]=useState('card'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const status=card.replacement_request_status||'none';
  const retire=async()=>{
    setBusy(true);setError('');
    try{const {data}=await base44.functions.invoke('revokeMyCard',{card_id:card.id});if(!data?.ok)throw new Error(data?.error||'Could not retire device.');setConfirm(false);await onReload();}
    catch(e){setError(e.response?.data?.error||e.message||'Unable to retire device.');}finally{setBusy(false);}
  };
  const request=async(action)=>{
    setBusy(true);setError('');
    try{const {data}=await base44.functions.invoke('manageNfcReplacement',{action,card_id:card.id,product});if(!data?.item)throw new Error(data?.error||'Request failed.');await onReload();}
    catch(e){setError(e.response?.data?.error||e.message||'Unable to save request.');}finally{setBusy(false);}
  };
  if(card.status==='replaced')return <p className="text-xs text-white/50">Retired product. Its old tap link is inactive. {card.replacement_device_code?'Replacement linked: '+card.replacement_device_code+'. Activate the new product when received.':''}</p>;
  return <div className="mt-2 rounded-lg border border-white/10 bg-black/20 p-3 space-y-2">
    {card.status!=='lost'?<>
      {!confirm?<button type="button" className={btn+' text-rose-300'} onClick={()=>setConfirm(true)} disabled={busy}><ShieldOff className="mr-1 inline h-4 w-4"/>Report lost or stolen</button>:<>
        <p className="text-sm text-rose-200">Deactivate this physical product permanently? Your Member ID and other devices stay active; this old device link stops routing.</p>
        <div className="flex flex-wrap gap-2"><button type="button" className={btn+' bg-rose-600'} disabled={busy} onClick={retire}>{busy?'Working…':'Confirm lost product'}</button><button className={btn} type="button" disabled={busy} onClick={()=>setConfirm(false)}>Cancel</button></div>
      </>}
    </>:<>
      <h4 className="font-semibold text-sm flex items-center gap-2"><Package className="h-4 w-4"/>Replacement product</h4>
      {['requested','reviewed'].includes(status)?<><p role="status" className="text-sm text-white/70">{status==='requested'?'Request received — awaiting review':'Reviewed — awaiting payment and fulfillment setup'}.</p><p className="text-xs text-white/50">{products.find(x=>x[0]===card.replacement_product)?.[1]||'NFC product'} · No payment collected or shipment created.</p>{status==='requested'&&<button type="button" disabled={busy} className={btn} onClick={()=>request('cancel')}>Cancel request</button>}</>:<>
        <label className="block text-xs text-white/70">Replacement type<select className="mt-1 block w-full rounded-lg border border-white/15 bg-[#17171f] px-3 py-2 text-sm" value={product} onChange={e=>setProduct(e.target.value)}>{products.map(([id,label,price])=><option key={id} value={id}>{label} · planned {price}</option>)}</select></label>
        <p className="text-xs text-white/50">Request a quote from support. Proposed price excludes shipping; availability and final price must be confirmed. No order or charge is created.</p>
        <button type="button" className={btn+' bg-white/10'} disabled={busy} onClick={()=>request('request')}>{busy?'Sending…':'Request replacement'}</button>
      </>}
    </>}
    {error&&<p role="alert" className="text-xs text-amber-200">{error}</p>}
  </div>;
}
