import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getOrCreateMemberIdentity } from '../../shared/memberIdentity.ts';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';
export default async function(req: Request): Promise<Response> {
  try {
    const base44=createClientFromRequest(req),user=await base44.auth.me().catch(()=>null);
    if(!user?.id)return Response.json({error:'Sign in to manage your device.'},{status:401});
    const body=await req.json().catch(()=>({})),id=String(body.card_id||'');
    const sr=base44.asServiceRole;
    const card=id?await sr.entities.NfcCard.get(id).catch(()=>null):null;
    if(!card||card.owner_id!==user.id||card.organization_id!==ORG_ID)return Response.json({error:'Product not found or requires support.'},{status:404});
    if(card.status==='lost')return Response.json({ok:true,card_id:card.id,status:'lost'});
    if(!['active','disabled','pending'].includes(card.status))return Response.json({error:'This device is already retired.'},{status:409});
    const updated=await sr.entities.NfcCard.update(card.id,{status:'lost',deactivated_date:new Date().toISOString()});
    // Retirement is effective even if a legacy identity needs manual review.
    await getOrCreateMemberIdentity(sr,user.id).catch(()=>null);
    await logCardEvent(sr,{card:updated,actorId:user.id,action:'revoke_lost',outcome:'success',detail:'owner-initiated'}).catch(()=>{});
    return Response.json({ok:true,card_id:card.id,status:'lost'});
  }catch{return Response.json({error:'Unable to retire this device.'},{status:500});}
}
