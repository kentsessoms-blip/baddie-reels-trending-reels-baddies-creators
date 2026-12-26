// Replacement requests are support requests only. No payment or shipment.
export const REPLACEMENT_PRODUCTS = {
  card: { label:'Standard NFC card', cents:999 },
  keychain: { label:'NFC keychain', cents:999 },
  wristband: { label:'NFC wristband', cents:1499 },
  metal_card: { label:'Premium metal card', cents:2999 },
};
export function replacementAllowed(card:any,userId:string,org:string) {
  return !!card&&card.owner_id===userId&&card.organization_id===org&&card.status==='lost';
}
export function safeReplacement(card:any) {
  return {id:card.id,card_code:card.card_code,status:card.status,product_type:card.product_type||'card',
    member_id:card.replacement_member_id||'',request_status:card.replacement_request_status||'none',requested_product:card.replacement_product||'',
    requested_at:card.replacement_requested_at||'',reviewed_at:card.replacement_reviewed_at||''};
}
export function requestPatch(card:any, product:string, memberId:string, now:string) {
  if(!Object.hasOwn(REPLACEMENT_PRODUCTS,product))throw new Error('Select a valid replacement product.');
  if(['requested','reviewed'].includes(card.replacement_request_status))return null;
  return {replacement_request_status:'requested',replacement_product:product,replacement_requested_at:now,replacement_member_id:memberId,replacement_reviewed_at:''};
}
