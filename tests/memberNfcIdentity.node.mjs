import test from 'node:test';
import assert from 'node:assert/strict';
import { ORG_ID } from '../base44/shared/cardActivation.ts';
import { deriveMemberId, normalizeMemberLookup, getOrCreateMemberIdentity, setPrimaryCard } from '../base44/shared/memberIdentity.ts';
import { replacementAllowed, requestPatch, safeReplacement, replacementLinkError, replacementLinkPatch } from '../base44/shared/nfcReplacement.ts';
const pref=ORG_ID==='badgirl'?'BB':'BL';
function entity(rows){
  return {rows,filter:async q=>rows.filter(x=>Object.entries(q).every(([k,v])=>x[k]===v)),get:async id=>rows.find(x=>x.id===id)||null,
    update:async(id,patch)=>{let r=rows.find(x=>x.id===id);Object.assign(r,patch);return {...r};},
    create:async patch=>{const r={id:'r'+rows.length,...patch};rows.push(r);return {...r};}};
}
function sr(identities=[],cards=[],profiles=[]){return {entities:{MemberIdentity:entity(identities),NfcCard:entity(cards),BaddieProfile:entity(profiles)}};}
test('brand-scoped deterministic unique-format id and legacy lookup',async()=>{
  const a=await deriveMemberId('abc123'),b=await deriveMemberId('other-user');
  assert.equal(a,await deriveMemberId('abc123'));assert.notEqual(a,b);
  assert.match(a,new RegExp('^'+pref+'(?:-[A-HJ-NP-Z2-9]{4}){4}$'));
  assert.deepEqual(normalizeMemberLookup(a.toLowerCase()),{field:'member_id',value:a});
  assert.deepEqual(normalizeMemberLookup('12345678'),{field:'member_number',value:'M12345678'});
  assert.equal(normalizeMemberLookup('not-an-id'),null);
});
test('legacy identity and public QR remain stable across backfill and profile edits',async()=>{
  const db=sr([{id:'i',user_id:'u',organization_id:ORG_ID,member_number:'M12345678',public_token:'old-token',primary_profile_id:'p',status:'active'}],[],[{id:'p',created_by_id:'u',organization_id:ORG_ID}]);
  const a=await getOrCreateMemberIdentity(db,'u','p'),b=await getOrCreateMemberIdentity(db,'u','different');
  assert.equal(a.member_id,b.member_id);assert.equal(b.member_number,'M12345678');assert.equal(b.public_token,'old-token');assert.equal(b.primary_profile_id,'p');assert.equal(db.entities.MemberIdentity.rows.length,1);
});
test('new account returns same ID, active products coexist, loss picks another device',async()=>{
  const db=sr([], [{id:'c1',organization_id:ORG_ID,owner_id:'u',status:'active'},{id:'c2',organization_id:ORG_ID,owner_id:'u',status:'active'}],[{id:'p',created_by_id:'u',organization_id:ORG_ID}]);
  const a=await getOrCreateMemberIdentity(db,'u','p');
  await setPrimaryCard(db,'u','c1','p');await setPrimaryCard(db,'u','c2','p');assert.equal(db.entities.NfcCard.rows[0].status,'active');
  await db.entities.NfcCard.update('c2',{status:'lost'});
  const b=await getOrCreateMemberIdentity(db,'u');assert.equal(b.member_id,a.member_id);assert.equal(b.public_token,a.public_token);assert.equal(b.primary_card_id,'c1');
  await assert.rejects(()=>setPrimaryCard(db,'someone-else','c1','p'));
});
test('replacement only allowed on owned lost product in same org, idempotent and safe',()=>{
 const card={id:'c',owner_id:'u',organization_id:ORG_ID,status:'lost',claim_pin:'secret-digest'};
 assert.equal(replacementAllowed(card,'u',ORG_ID),true);assert.equal(replacementAllowed(card,'other',ORG_ID),false);
 assert.equal(replacementAllowed({...card,organization_id:'other'},'u',ORG_ID),false);assert.equal(replacementAllowed({...card,status:'active'},'u',ORG_ID),false);
 const patch=requestPatch(card,'card','id','now');assert.equal(patch.replacement_request_status,'requested');assert.equal(requestPatch({...card,...patch},'keychain','id','later'),null);
 assert.throws(()=>requestPatch(card,'unknown','id','now'));assert.equal('claim_pin' in safeReplacement({...card,...patch}),false);
});
test('cross-organization identity is not silently adopted',async()=>{await assert.rejects(()=>getOrCreateMemberIdentity(sr([{id:'i',user_id:'u',organization_id:'other'}]),'u'));});

test('link replacement requires reviewed loss, correct brand, unclaimed/assigned inventory and product type',()=>{
 const old={id:'old',owner_id:'u',organization_id:ORG_ID,status:'lost',replacement_request_status:'reviewed',replacement_member_id:'permanent',replacement_product:'card'};
 const next={id:'new',card_code:'NEW123',organization_id:ORG_ID,status:'active',registration_source:'pre_issued',product_type:'card'};
 assert.equal(replacementLinkError(old,next,ORG_ID),'');
 for(const bad of [{owner_id:'other'},{status:'lost'},{organization_id:'other'},{product_type:'keychain'},{replacement_for_card_id:'other'},{claimed:true},{registration_source:'self_registered'},{source_order_id:'unpaid'}])assert.ok(replacementLinkError(old,{...next,...bad},ORG_ID));
 assert.ok(replacementLinkError({...old,replacement_request_status:'requested'},next,ORG_ID));
 assert.equal(replacementLinkError(old,{...next,owner_id:'u',status:'pending',assignment_source:'admin_account',replacement_for_card_id:'old'},ORG_ID),'');
 const linked={...old,...replacementLinkPatch(old,next,'now')};assert.equal(linked.status,'replaced');assert.equal(linked.replacement_member_id,'permanent');assert.equal(linked.replaced_by,'new');assert.equal(safeReplacement(linked).replacement_device_code,'NEW123');
});
