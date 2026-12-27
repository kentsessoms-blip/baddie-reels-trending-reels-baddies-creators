import test from 'node:test'; import assert from 'node:assert/strict';
import { ORG_ID } from '../base44/shared/cardActivation.ts';
import { deriveMemberId, getOrCreateMemberIdentity, setPrimaryCard, memberQrUrl } from '../base44/shared/memberIdentity.ts';
import { consumeClaimSecret, pinDigest, newPin, safeCard } from '../base44/shared/claimPin.ts';
import { cardTapUrl } from '../base44/shared/profileUrls.ts';
function db(rows=[],cards=[],profiles=[]){
 const entity = list => ({filter:async (query)=>list.filter(x=>Object.entries(query).every(([k,v])=>x[k]===v)),get:async id=>list.find(x=>x.id===id)?{...list.find(x=>x.id===id)}:null,update:async(id,patch)=>{let row=list.find(x=>x.id===id);Object.assign(row,patch);return {...row};},create:async p=>{let row={id:'r'+list.length,...p};list.push(row);return {...row};}});
 return {entities:{MemberIdentity:entity(rows),NfcCard:entity(cards),BaddieProfile:entity(profiles)}};
}
test('permanent branded ID and old QR preserved; second card remains active; card retired independently',async()=>{
 const existing=[{id:'i1',user_id:'u',organization_id:ORG_ID,member_number:'M12345678',public_token:'legacy-token',primary_profile_id:'p',status:'active'}];
 const cards=[{id:'c1',owner_id:'u',organization_id:ORG_ID,status:'active'},{id:'c2',owner_id:'u',organization_id:ORG_ID,status:'active'}];
 const sr=db(existing,cards,[{id:'p',created_by_id:'u',organization_id:ORG_ID}]);
 const a=await getOrCreateMemberIdentity(sr,'u','p'), b=await getOrCreateMemberIdentity(sr,'u','p');
 assert.equal(a.member_id,b.member_id);assert.match(a.member_id,/^(BB|BD)(?:-[A-HJ-NP-Z2-9]{4}){4}$/);
 assert.equal(a.member_number,'M12345678'); assert.equal(a.public_token,'legacy-token');
 assert.equal(existing.length,1); assert.notEqual(await deriveMemberId('other'),a.member_id);
 await setPrimaryCard(sr,'u','c1','p');await setPrimaryCard(sr,'u','c2','p');
 assert.equal(cards[0].status,'active');await sr.entities.NfcCard.update('c2',{status:'lost'});
 const c=await getOrCreateMemberIdentity(sr,'u','p');assert.equal(c.primary_card_id,'c1');assert.equal(c.member_id,a.member_id);
 await assert.rejects(()=>setPrimaryCard(sr,'x','c1','p'));
});
test('consume claim atomically: one winner, no replay, wrong PIN denied, locked and retired denied',async()=>{
 const pin=newPin();const digest=await pinDigest('CODE',pin);
 const card={id:'c',organization_id:ORG_ID,status:'active',claimed:false,claim_pin:digest};
 let current={...card}; const sr={entities:{NfcCard:{updateMany:async(query,update)=>{
  const clauses=query.$and;
  assert.equal(clauses[0].id,'c');assert.equal(clauses[0].claim_pin,digest);
  if(current.claim_pin!==digest||current.claimed||current.owner_id||current.status!==clauses[0].status)return {updated:0};
  Object.assign(current,update.$set);return {updated:1};
 },get:async()=>({...current})}}};
 const patch=u=>({owner_id:u,claimed:true,status:'active',claim_pin:null});
 assert.equal(await consumeClaimSecret(sr,card,'wrong',patch('x')),null);
 assert.equal(await consumeClaimSecret(sr,{...card,pin_locked_until:'2099-01-01'},digest,patch('x')),null);
 assert.equal(await consumeClaimSecret(sr,{...card,status:'lost'},digest,patch('x')),null);
 const outcomes=await Promise.all([consumeClaimSecret(sr,card,digest,patch('one')),consumeClaimSecret(sr,card,digest,patch('two'))]);
 assert.equal(outcomes.filter(Boolean).length,1);assert.equal(await consumeClaimSecret(sr,card,digest,patch('late')),null);
 assert.equal('claim_pin' in safeCard(current),false);assert.equal(current.claim_pin,null);
});
test('unique product QR links stay on brand and never embed the separate secret',()=>{
 const pin=newPin();const url1=cardTapUrl('CODE0001'),url2=cardTapUrl('CODE0002');
 const host=ORG_ID==='badgirl'?'badboys.bio':'www.baddielink.me';
 assert.equal(new URL(url1).hostname,host);assert.notEqual(url1,url2);assert.equal(new URL(url1).pathname,'/t/CODE0001');assert.ok(!url1.includes(pin));assert.ok(!memberQrUrl('legacy-token').includes(pin));
});