import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';
import { getOrCreateMemberIdentity, normalizeMemberLookup, ensureBrandedIdentity } from '../../shared/memberIdentity.ts';
import { replacementAllowed, requestPatch, safeReplacement } from '../../shared/nfcReplacement.ts';
const arr=(r:any):any[]=>Array.isArray(r)?r:(r?.items??[]);
const json=(d:any,status=200)=>Response.json(d,{status});
export default async function(req:Request):Promise<Response>{
  try {
    const base44=createClientFromRequest(req);
    const user=await base44.auth.me().catch(()=>null);
    if(!user?.id)return json({error:'Sign in first.'},401);
    const body=await req.json().catch(()=>({})), action=String(body.action||'');
    const sr=base44.asServiceRole;
    if(action.startsWith('admin_')){
      if(user.role!=='admin')return json({error:'Admin only.'},403);
      if(action==='admin_list'){
        const rows=await sr.entities.NfcCard.filter({organization_id:ORG_ID,replacement_request_status:{$in:['requested','reviewed']}},{sort:'-replacement_requested_at',limit:100}).then(arr);
        return json({items:rows.map(safeReplacement),limit:100});
      }
      if(action==='admin_lookup'){
        const key=normalizeMemberLookup(body.member_id);
        if(!key)return json({error:'Enter a valid member ID or legacy number.'},400);
        const rows=await sr.entities.MemberIdentity.filter({[key.field]:key.value,organization_id:ORG_ID},{limit:10}).then(arr);
        if(!rows.length)return json({found:false});
        if(new Set(rows.map((r:any)=>r.user_id)).size!==1)return json({error:'Ambiguous identity; review records.'},409);
        const identity=await ensureBrandedIdentity(sr,rows[0]);
        const profiles=await sr.entities.BaddieProfile.filter({created_by_id:identity.user_id},{limit:20}).then(arr);
        const devices=await sr.entities.NfcCard.filter({owner_id:identity.user_id,organization_id:ORG_ID},{limit:100}).then(arr);
        return json({found:true,member_id:identity.member_id,legacy_number:identity.member_number,username:profiles.find((p:any)=>!p.organization_id||p.organization_id===ORG_ID)?.username||'',devices:devices.map(safeReplacement)});
      }
      if(action==='admin_review'){
        const card=await sr.entities.NfcCard.get(String(body.card_id||'')).catch(()=>null);
        if(!card||card.organization_id!==ORG_ID||card.status!=='lost'||card.replacement_request_status!=='requested') return json({error:'Pending lost-product request not found.'},404);
        const updated=await sr.entities.NfcCard.update(card.id,{replacement_request_status:'reviewed',replacement_reviewed_at:new Date().toISOString()});
        await logCardEvent(sr,{card:updated,actorId:user.id,actorRole:'admin',action:'replacement_review',outcome:'success',detail:'reviewed only; not paid or shipped'}).catch(()=>{});
        return json({item:safeReplacement(updated)});
      }
      return json({error:'Unknown admin action.'},400);
    }
    const cardId=String(body.card_id||'');
    const card=cardId?await sr.entities.NfcCard.get(cardId).catch(()=>null):null;
    if(!replacementAllowed(card,user.id,ORG_ID))return json({error:'Report your own product lost first. Products without a verified organization require support.'},404);
    if(action==='cancel'){
      if(card.replacement_request_status!=='requested')return json({error:'Only a pending request can be cancelled.'},409);
      const updated=await sr.entities.NfcCard.update(card.id,{replacement_request_status:'cancelled'});
      return json({item:safeReplacement(updated)});
    }
    if(action!=='request')return json({error:'Unknown action.'},400);
    if(user.status==='suspended')return json({error:'Account suspended.'},403);
    const identity=await getOrCreateMemberIdentity(sr,user.id);
    if(identity.status!=='active')return json({error:'Account identity is not active.'},403);
    const product=String(body.product||'');
    let patch;
    try{patch=requestPatch(card,product,identity.member_id,new Date().toISOString());}catch(e){return json({error:(e as Error).message},400);}
    if(!patch)return json({item:safeReplacement(card)});
    const updated=await sr.entities.NfcCard.update(card.id,patch);
    await logCardEvent(sr,{card:updated,actorId:user.id,action:'replacement_request',outcome:'success',detail:'manual support request; no payment or shipment'}).catch(()=>{});
    return json({item:safeReplacement(updated)});
  }catch{return json({error:'Unable to manage replacement request. Please contact support.'},500);}
}
