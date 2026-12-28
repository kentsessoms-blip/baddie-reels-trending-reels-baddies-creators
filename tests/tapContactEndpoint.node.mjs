import test from 'node:test'; import assert from 'node:assert/strict'; import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){
 if(specifier.startsWith('npm:@base44/sdk@'))return {url:'data:text/javascript,export const createClientFromRequest=()=>globalThis.__tapContactTestClient',shortCircuit:true};
 if(specifier.startsWith('npm:qrcode@'))return {url:'data:text/javascript,export default {toDataURL:async(url)=>%22fake-test-only:%22%2Burl}',shortCircuit:true};
 return next(specifier,context);
}});
const {default: handle} = await import('../base44/functions/manageTapContacts/entry.ts');
const profile={id:'p1',username:'example',display_name:'Example',created_by_id:'owner',visibility:'public'};
function db({viewer=null,profilePatch={},records=[],blocks=[],restrictions=[],countOverride}={}){
 const profiles=[{...profile,...profilePatch},{id:'p2',username:'other',created_by_id:'other',visibility:'public'}];
 const isMatch=(row,q)=>Object.entries(q).every(([k,v])=>typeof v==='object'&&v?.$gte?String(row[k]||'')>=v.$gte:row[k]===v);
 const entity=(list)=>({filter:async q=>list.filter(row=>isMatch(row,q)),count:async q=>countOverride??list.filter(row=>isMatch(row,q)).length,get:async id=>list.find(row=>row.id===id)||null,create:async payload=>{const row={id:'r'+(list.length+1),created_date:new Date().toISOString(),...payload};list.push(row);return {...row}},update:async(id,patch)=>{const row=list.find(x=>x.id===id);Object.assign(row,patch);return {...row}},delete:async id=>{list.splice(list.findIndex(x=>x.id===id),1)}});
 const sr={entities:{BaddieProfile:entity(profiles),TapContact:entity(records),UserBlock:entity(blocks),UserRestriction:entity(restrictions),ProfileAccessKey:entity([])}};
 globalThis.__tapContactTestClient={asServiceRole:sr,auth:{me:async()=>viewer}};
 return records;
}
async function request(body){const r=await handle(new Request('https://test.invalid',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));return [r.status,await r.json()]}
const submission={action:'submit',profile_id:'p1',username:'example',name:'Test Visitor',email:'test@example.invalid',consent:true};
test('actual entrypoint accepts consent, ignores forged owner, blocks duplicate transfer',async()=>{
 const records=db();let r=await request({...submission,owner_id:'attacker',source:'manual',status:'closed'});assert.equal(r[0],200);assert.equal(records.length,1);assert.equal(records[0].owner_id,'owner');assert.equal(records[0].source,'visitor');assert.ok(records[0].consented_at);assert.equal(records[0].status,'new');r=await request(submission);assert.equal(r[0],200);assert.equal(records.length,1)
});
test('actual entrypoint rejects forged destination, no consent, hidden, private, adult, suspended, blocked, and rate-limited',async()=>{
 for(const options of [{profilePatch:{visibility:'paused'}},{profilePatch:{visibility:'private'}},{profilePatch:{show_contact_form:false}},{profilePatch:{adults_only:true}},{profilePatch:{is_age_restricted:true}},{profilePatch:{member_status:'suspended'}},{restrictions:[{user_id:'owner',active:true,type:'permanent_ban'}]},{viewer:{id:'blocked'},blocks:[{blocker_user_id:'owner',blocked_user_id:'blocked'}]}]){
  const records=db(options);assert.equal((await request(submission))[0],403);assert.equal(records.length,0)
 }
 let r=db();assert.equal((await request({...submission,profile_id:'p2'}))[0],403);assert.equal((await request({...submission,consent:false}))[0],400);assert.equal(r.length,0);
 r=db({countOverride:50});assert.equal((await request(submission))[0],429);assert.equal(r.length,0)
});
test('actual entrypoint isolates owner and supports manual contacts, notes, tags, exportable list, and delete',async()=>{
 const records=db({viewer:{id:'owner'},records:[{id:'foreign',profile_id:'p2',owner_id:'other',name:'Foreign',source:'manual'}]});
 let result=await request({action:'create',profile_id:'p1',contact:{name:'Synthetic',email:'a@example.invalid',owner_id:'other'},right_to_store:true});
 assert.equal(result[0],200);const id=result[1].contact.id;assert.equal(records[1].owner_id,'owner');
 result=await request({action:'list',profile_id:'p1'});assert.equal(result[0],200);assert.equal(result[1].contacts.length,1);assert.equal(result[1].contacts[0].id,id);
 assert.equal((await request({action:'list',profile_id:'p2'}))[0],403);
 assert.equal((await request({action:'update',profile_id:'p1',contact_id:'foreign',contact:{name:'Stolen',email:'bad@example.invalid'}}))[0],403);
 result=await request({action:'update',profile_id:'p1',contact_id:id,contact:{name:'Synthetic',email:'a@example.invalid',notes:'private',tags:'customer',status:'qualified',owner_id:'other'}});
 assert.equal(result[0],200);assert.equal(result[1].contact.owner_id,'owner');assert.equal(result[1].contact.notes,'private');assert.deepEqual(result[1].contact.tags,['customer']);
 assert.equal((await request({action:'delete',profile_id:'p1',contact_id:id}))[0],200);assert.equal(records.length,1);assert.equal(records[0].id,'foreign');
 db();assert.equal((await request({action:'list',profile_id:'p1'}))[0],401)
});
