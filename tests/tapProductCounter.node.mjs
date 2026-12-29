import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSequentialCodes as allocate, setNextNumber as setCounter } from '../base44/shared/nfcCodes.ts';
const brand = 'Baddie';
function database() {
 const row={id:'config',config_key:brand==='Baddie'?'baddielink':'card_ids',next_number:brand==='Baddie'?10001:'10001',issued_through:0};
 const config={filter:async()=>[{...row}],updateMany:async(q,u)=>{
    if(q.id!==row.id||q.config_key!==row.config_key||q.next_number!==row.next_number)return {updated:0};
    Object.assign(row,u.$set);return {updated:1};
 }};
 const cards={filter:async()=>[]};
 return {sr:{entities:{NfcIdConfig:config,CardIdConfig:config,NfcCard:cards}},row};
}
test('competing batch allocations reserve disjoint IDs before any card rows exist',async()=>{
 const {sr,row}=database();
 const ranges=await Promise.all([allocate(sr,3),allocate(sr,3),allocate(sr,3)]);
 const all=ranges.flat();assert.equal(all.length,9);assert.equal(new Set(all).size,9);
 assert.equal(Number(row.next_number),10010);
});
test('operator raise-only counter keeps reserved codes unavailable for future batches',async()=>{
 const {sr}=database();await allocate(sr,3);
 if(brand==='Baddie'){
   assert.equal((await setCounter(sr,10001)).ok,false);
   assert.equal((await setCounter(sr,10030)).ok,true);
 }else{
   await assert.rejects(()=>setCounter(sr,{nextNumber:10001}));
   await setCounter(sr,{nextNumber:10030});
 }
 const codes=await allocate(sr,2);assert.deepEqual(codes,[brand==='Baddie'?'BL10030':'BB10030',brand==='Baddie'?'BL10031':'BB10031']);
});
