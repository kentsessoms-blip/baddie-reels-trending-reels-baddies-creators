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
    requested_at:card.replacement_requested_at||'',reviewed_at:card.replacement_reviewed_at||'',replacement_device_code:card.replacement_device_code||'',linked_at:card.replacement_linked_at||''};
}
export function requestPatch(card:any, product:string, memberId:string, now:string) {
  if(!Object.hasOwn(REPLACEMENT_PRODUCTS,product))throw new Error('Select a valid replacement product.');
  if(['requested','reviewed'].includes(card.replacement_request_status))return null;
  return {replacement_request_status:'requested',replacement_product:product,replacement_requested_at:now,replacement_member_id:memberId,replacement_reviewed_at:''};
}

// Only an administrator may link an actual, pre-issued inventory item. Never
// mint a virtual replacement, change another owner's device, or claim shipment.
export function replacementLinkError(old:any,next:any,org:string) {
  if(!old||old.organization_id!==org||old.status!=='lost'||old.replacement_request_status!=='reviewed'||!old.owner_id||!old.replacement_member_id) return 'A reviewed lost-product request is required.';
  if(!next||next.id===old.id||next.organization_id!==org||!['pending','active'].includes(next.status)||next.registration_source!=='pre_issued') return 'Select an existing pre-issued product in this brand.';
  if(next.owner_id&&next.owner_id!==old.owner_id) return 'That product already belongs to another account.';
  if(next.replacement_for_card_id&&next.replacement_for_card_id!==old.id) return 'That product is already allocated to another replacement.';
  if(next.owner_id===old.owner_id&&(!['admin_account','verified_order'].includes(next.assignment_source)||next.status!=='pending')) return 'Use unclaimed inventory or a pending product assigned by an admin or verified order.';
  if(!next.owner_id&&(next.claimed===true||next.source_order_id)) return 'That product is not available inventory.';
  const type=next.product_type==='pvc_card'?'card':(next.product_type||'card');
  if(type!==old.replacement_product) return 'Product type must match the reviewed request.';
  return '';
}
export function replacementLinkPatch(old:any,next:any,now:string) {
  return {status:'replaced',replaced_by:next.id,replacement_request_status:'linked',replacement_device_code:next.card_code,replacement_linked_at:now};
}
