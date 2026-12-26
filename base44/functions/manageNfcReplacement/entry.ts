import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';
import { getOrCreateMemberIdentity, normalizeMemberLookup, ensureBrandedIdentity } from '../../shared/memberIdentity.ts';
import { replacementAllowed, requestPatch, safeReplacement, replacementLinkError, replacementLinkPatch } from '../../shared/nfcReplacement.ts';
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
      if(action==='admin_link'){
        const old=await sr.entities.NfcCard.get(String(body.card_id||'')).catch(()=>null);
        const code=String(body.device_code||'').trim().toUpperCase();
        if(!code||code.length>100)return json({error:'Enter the ID printed on the new product.'},400);
        if(old?.organization_id===ORG_ID&&old.replacement_request_status==='linked'&&old.replacement_device_code===code)return json({item:safeReplacement(old)});
        const rows=await sr.entities.NfcCard.filter({card_code:code,organization_id:ORG_ID},{limit:2}).then(arr);
        if(rows.length!==1)return json({error:'Product code unavailable or ambiguous.'},404);
        const next=rows[0], error=replacementLinkError(old,next,ORG_ID);
        if(error)return json({error},409);
        const prior=await sr.entities.NfcCard.filter({replaced_by:next.id,organization_id:ORG_ID},{limit:2}).then(arr);
        if(prior.some((r:any)=>r.id!==old.id))return json({error:'Product already used as a replacement.'},409);
        const identities=await sr.entities.MemberIdentity.filter({organization_id:ORG_ID,user_id:old.owner_id,member_id:old.replacement_member_id},{limit:2}).then(arr);
        if(!identities.some((r:any)=>r.status==='active'))return json({error:'Active member identity not found.'},409);
        const now=new Date().toISOString();
        // Reserve the new physical product to this request with conditional
        // writes; re-read it before completing the old record. If completion
        // fails, retry with this same code; no payment or shipment is triggered.
        if(next.replacement_for_card_id!==old.id){
          await sr.entities.NfcCard.updateMany({$and:[{id:next.id,organization_id:ORG_ID,status:next.status},{ $or:[{replacement_for_card_id:{$exists:false}},{replacement_for_card_id:null},{replacement_for_card_id:''}] },next.owner_id?{owner_id:next.owner_id}:{$or:[{owner_id:{$exists:false}},{owner_id:null},{owner_id:''}]}]},{$set:{owner_id:old.owner_id,status:'pending',claimed:false,claim_pin:null,assignment_source:next.assignment_source==='verified_order'?'verified_order':'admin_account',assigned_at:now,replacement_for_card_id:old.id,assigned_profile_id:null,assigned_username:null}});
        }
        const reserved=await sr.entities.NfcCard.get(next.id);
        if(reserved.owner_id!==old.owner_id||reserved.replacement_for_card_id!==old.id||reserved.status!=='pending')return json({error:'Inventory changed. Refresh and try another product.'},409);
        await sr.entities.NfcCard.updateMany({id:old.id,organization_id:ORG_ID,status:'lost',replacement_request_status:'reviewed',owner_id:old.owner_id},{$set:replacementLinkPatch(old,reserved,now)});
        const updated=await sr.entities.NfcCard.get(old.id);
        if(updated.replaced_by!==next.id||updated.replacement_request_status!=='linked')return json({error:'Request changed; product reserved to the member. Contact support before issuing another.'},409);
        await logCardEvent(sr,{card:updated,actorId:user.id,actorRole:'admin',action:'replacement_link',outcome:'success',detail:'existing inventory linked; no payment or shipment'}).catch(()=>{});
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
