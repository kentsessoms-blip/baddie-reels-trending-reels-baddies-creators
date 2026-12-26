import { MAX_DRAFTS, MAX_TOTAL_BYTES } from './reelPublisher.mjs';
// Local-only drafts: never upload original files or captions to a server.
const NAME='creator-crosspost-v1', STORE='drafts';
function openDB(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(NAME,1);
    request.onupgradeneeded=()=>{const s=request.result.createObjectStore(STORE,{keyPath:'id'});s.createIndex('scope','scope');};
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error); request.onblocked=()=>reject(new Error('Draft storage is blocked. Close other tabs.'));
  });
}
async function transaction(mode,operate){
  const db=await openDB();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode), s=tx.objectStore(STORE);
    let result, failure;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(failure||tx.error);tx.onabort=()=>reject(failure||tx.error||new Error('Draft storage stopped.'));
    const done=value=>{result=value;}, fail=e=>{failure=e;tx.abort();};
    try{operate(s,done,fail);}catch(e){fail(e);}
  });}finally{db.close();}
}
export function listDrafts(scope){
  return transaction('readonly',(s,done)=>{const r=s.index('scope').getAll(scope);r.onsuccess=()=>done(r.result.sort((a,b)=>b.updatedAt-a.updatedAt));});
}
export function saveDraft(scope,record){
  return transaction('readwrite',(s,done,fail)=>{
    const r=s.index('scope').getAll(scope);
    r.onsuccess=()=>{
      const entries=r.result.filter(x=>x.id!==record.id);
      if(entries.length>=MAX_DRAFTS)return fail(new Error('Delete an old draft before saving another.'));
      if(entries.reduce((n,x)=>n+(x.file?.size||0),0)+(record.file?.size||0)>MAX_TOTAL_BYTES)return fail(new Error('Local draft storage limit reached. Delete an old draft.'));
      const existing=s.get(record.id);
      existing.onsuccess=()=>{
        if(existing.result && existing.result.scope!==scope)return fail(new Error('Draft belongs to a different profile.'));
        const next={...record,scope,updatedAt:Date.now()};
        const put=s.put(next);put.onsuccess=()=>done(next);
      };
    };
  });
}
export function removeDraft(scope,id){
  return transaction('readwrite',(s,done,fail)=>{const r=s.get(id);r.onsuccess=()=>{
    if(!r.result||r.result.scope!==scope)return fail(new Error('Draft not found.'));
    const del=s.delete(id);del.onsuccess=()=>done(true);
  };});
}
