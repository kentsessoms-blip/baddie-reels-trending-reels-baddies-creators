// Sequential printable product codes are public and separate from the secret.
// Reserve numeric ranges atomically before issuing cards so separate admin/
// checkout requests cannot publish the same code. Previously issued links
// are not rewritten. A missing or ambiguous counter needs operator review.
export const DEFAULT_START_NUMBER = 10001;
const CONFIG_KEY = 'baddielink';
const SEQ_RE = /^BL(\d{5,})$/;
const SEQ_QUERY = '^BL\\d{5,}$';
const arr=(r:any):any[]=>Array.isArray(r)?r:(r?.items??[]);
export function sequentialCode(n: number): string { return 'BL' + String(n).padStart(5, '0'); }

async function highestIssued(sr:any): Promise<number> {
  // Check every page, not just lexical top results; longer numbers sort
  // differently than shorter numbers.
  let max=0,skip=0;
  for (;;) {
    const rows=arr(await sr.entities.NfcCard.filter({card_code:{$regex:SEQ_QUERY}},'created_date',500,skip,['id','card_code']));
    for (const row of rows) {
      const m=SEQ_RE.exec(String(row.card_code||'').toUpperCase());
      if(m)max=Math.max(max,Number(m[1]));
    }
    if(rows.length<500)break;
    skip+=rows.length;
    if(skip>100000)throw new Error('Review product counter before issuing more cards.');
  }
  return max;
}
async function config(sr:any) {
  let rows=arr(await sr.entities.NfcIdConfig.filter({config_key:CONFIG_KEY},'created_date',2));
  if(!rows.length) {
    await sr.entities.NfcIdConfig.create({config_key:CONFIG_KEY,next_number:DEFAULT_START_NUMBER});
    rows=arr(await sr.entities.NfcIdConfig.filter({config_key:CONFIG_KEY},'created_date',2));
  }
  if(rows.length!==1)throw new Error('Product counter requires admin review.');
  return rows[0];
}
function numberOf(row:any) { const n=Number(row.next_number); if(!Number.isSafeInteger(n)||n<1)throw new Error('Invalid product counter.');return Math.max(DEFAULT_START_NUMBER,n); }
async function reserve(sr:any,row:any,next:number,userId='') {
  if(!Number.isSafeInteger(next)||next<numberOf(row))throw new Error('Invalid product counter.');
  const result=await sr.entities.NfcIdConfig.updateMany({id:row.id,config_key:CONFIG_KEY,next_number:row.next_number},{$set:{next_number:next,...(userId?{updated_by:userId}:{})}});
  return result?.updated===1;
}
export async function readCounter(sr:any):Promise<number> {return numberOf(await config(sr));}
export async function minimumNextNumber(sr:any):Promise<number>{
  return Math.max(await readCounter(sr),(await highestIssued(sr))+1,DEFAULT_START_NUMBER);
}
export async function setNextNumber(sr:any, requested:number,userId=''):Promise<{ok:boolean;next_number?:number;minimum?:number}>{
  const value=Math.floor(requested);
  for(let attempt=0;attempt<6;attempt++){
    const row=await config(sr),minimum=Math.max(numberOf(row),(await highestIssued(sr))+1);
    if(!Number.isSafeInteger(value)||value<minimum)return{ok:false,minimum};
    if(value===numberOf(row)||await reserve(sr,row,value,userId))return{ok:true,next_number:value,minimum};
  }
  return {ok:false,minimum:await minimumNextNumber(sr)};
}
export async function nextSequentialCodes(sr:any,count:number):Promise<string[]>{
  if(!Number.isSafeInteger(count)||count<1||count>1000)throw new Error('Invalid product quantity.');
  const floor=Math.max(DEFAULT_START_NUMBER,(await highestIssued(sr))+1);
  for(let attempt=0;attempt<8;attempt++){
    const row=await config(sr),start=Math.max(numberOf(row),floor);
    const codes=Array.from({length:count},(_,i)=>sequentialCode(start+i));
    if(!await reserve(sr,row,start+count))continue;
    const clash=arr(await sr.entities.NfcCard.filter({card_code:{$in:codes}},null,1));
    if(!clash.length)return codes;
    // Consumed numbers are never put back, including after errors.
  }
  throw new Error('Unable to safely reserve unique product IDs. Try again.');
}
