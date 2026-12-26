// Permanent account identity, separate from the physical NFC product and QR.
// New branded IDs are deterministically derived from the immutable auth user
// ID, not from a username, subscription, or hardware code. Never credentials.
import { PROFILE_BASE_URL } from './profileUrls.ts';
import { ORG_ID } from './cardActivation.ts';
const PREFIX = ORG_ID === 'badgirl' ? 'BB' : 'BL';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);
export async function deriveMemberId(userId: string): Promise<string> {
  if (!userId) throw new Error('User ID required.');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('member-id-v1:' + PREFIX + ':' + userId)));
  // 80-bit ID, readable unambiguous characters; collision check before storage.
  let value = '';
  for (let i=0;i<16;i++) value += ALPHABET[bytes[i] & 31];
  return PREFIX + '-' + value.match(/.{4}/g)!.join('-');
}
export function normalizeMemberLookup(raw: unknown): { field: 'member_id' | 'member_number', value: string } | null {
  const code=String(raw || '').trim().toUpperCase().replace(/\s+/g,'');
  if (/^\d{8}$/.test(code)) return {field:'member_number',value:'M'+code};
  if (/^M\d{8}$/.test(code)) return {field:'member_number',value:code};
  const part=code.replace(/-/g,'');
  if (part.slice(0,2)!==PREFIX || part.length!==18 || [...part.slice(2)].some(c=>!ALPHABET.includes(c))) return null;
  return {field:'member_id',value:PREFIX+'-'+part.slice(2).match(/.{4}/g)!.join('-')};
}
export function newMemberNumber(): string {
  const bytes=crypto.getRandomValues(new Uint8Array(8));
  return 'M'+Array.from(bytes,b=>String(b%10)).join('');
}
export function newPublicToken(): string {
  const bytes=crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes,b=>ALPHABET[b&31]).join('');
}
export function memberQrUrl(token: string): string {
  return PROFILE_BASE_URL+'/m/'+encodeURIComponent(token);
}
async function assertAvailable(sr: any, memberId: string, userId: string) {
  const matches=await sr.entities.MemberIdentity.filter({member_id:memberId},{limit:10}).then(arr);
  if(matches.some((row:any)=>row.user_id!==userId)) throw new Error('Member ID collision. Contact support.');
}
export async function ensureBrandedIdentity(sr: any, identity: any) {
  if(!identity?.user_id || identity.organization_id!==ORG_ID) throw new Error('Identity organization needs review.');
  if(identity.member_id) { await assertAvailable(sr,identity.member_id,identity.user_id); return identity; }
  const member_id=await deriveMemberId(identity.user_id);
  await assertAvailable(sr,member_id,identity.user_id);
  return sr.entities.MemberIdentity.update(identity.id,{member_id});
}
async function findIdentity(sr: any, userId: string) {
  const rows=await sr.entities.MemberIdentity.filter({user_id:userId},{sort:'created_date',limit:20}).then(arr);
  // Never silently reassign another organization's legacy row.
  const own=rows.find((row:any)=>row.organization_id===ORG_ID);
  if(!own&&rows.length) throw new Error('Identity organization needs review.');
  return own||null;
}
export async function createMemberIdentity(sr: any, userId: string, profileId = '') {
  const member_id=await deriveMemberId(userId);
  await assertAvailable(sr,member_id,userId);
  for(let attempt=0;attempt<8;attempt++){
    const existing=await findIdentity(sr,userId);
    if(existing) return ensureBrandedIdentity(sr,existing);
    const member_number=newMemberNumber(), public_token=newPublicToken();
    const [byNum,byToken]=await Promise.all([
      sr.entities.MemberIdentity.filter({member_number},{limit:1}).then(arr),
      sr.entities.MemberIdentity.filter({public_token},{limit:1}).then(arr),
    ]);
    if(byNum.length||byToken.length)continue;
    await sr.entities.MemberIdentity.create({organization_id:ORG_ID,user_id:userId,member_id,member_number,public_token,primary_profile_id:profileId,primary_card_id:'',status:'active',assigned_at:new Date().toISOString()});
    // Re-read the earliest record to converge after a concurrent creation.
    const saved=await findIdentity(sr,userId);
    if(saved)return ensureBrandedIdentity(sr,saved);
  }
  throw new Error('Unable to assign member identity.');
}
export async function getOrCreateMemberIdentity(sr: any, userId: string, profileId = '') {
  const found=await findIdentity(sr,userId);
  if(!found)return reconcilePrimary(sr,await createMemberIdentity(sr,userId,profileId));
  let identity=await ensureBrandedIdentity(sr,found);
  if(!identity.primary_profile_id && profileId) {
    const profile=await sr.entities.BaddieProfile.get(profileId).catch(()=>null);
    if(profile?.created_by_id===userId && (!profile.organization_id || profile.organization_id===ORG_ID)) identity=await sr.entities.MemberIdentity.update(identity.id,{primary_profile_id:profileId});
  }
  return reconcilePrimary(sr,identity);
}
export async function reconcilePrimary(sr: any, identity: any) {
  if(identity.primary_card_id){
    const card=await sr.entities.NfcCard.get(identity.primary_card_id).catch(()=>null);
    if(card?.owner_id===identity.user_id && card.organization_id===ORG_ID && card.status==='active')return identity;
  }
  const cards=await sr.entities.NfcCard.filter({owner_id:identity.user_id,organization_id:ORG_ID,status:'active'},{sort:'created_date',limit:20}).then(arr);
  if(cards.length) return sr.entities.MemberIdentity.update(identity.id,{primary_card_id:cards[0].id});
  return identity.primary_card_id?sr.entities.MemberIdentity.update(identity.id,{primary_card_id:''}):identity;
}
// Selecting a primary product must not retire any other active products.
export async function setPrimaryCard(sr: any,userId: string,cardId: string,profileId: string) {
  const card=await sr.entities.NfcCard.get(cardId).catch(()=>null);
  if(!card||card.owner_id!==userId||card.organization_id!==ORG_ID||card.status!=='active')throw new Error('Active owned product required.');
  const identity=await getOrCreateMemberIdentity(sr,userId,profileId);
  return sr.entities.MemberIdentity.update(identity.id,{primary_card_id:cardId});
}
