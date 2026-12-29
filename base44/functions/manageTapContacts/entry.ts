import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { findProfileByUsername } from '../../shared/profileLookup.ts';
import { decideAccess, profileOrgOk } from '../../shared/profileAccess.ts';
import { verifyGrant } from '../../shared/accessGrant.ts';
import { normalizeContact, ownerFields, ownsContact, visitorAllowed, activeRestriction, trimField } from '../../shared/tapContactPolicy.js';
const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);
const response = (body: any, status = 200) => Response.json(body, { status });
const publicError = () => response({ error: 'Contact exchange is unavailable for this profile.' }, 403);
export default async function(req: Request): Promise<Response> {
 try {
  const body = await req.json().catch(() => ({}));
  const base44 = createClientFromRequest(req);
  const sr = base44.asServiceRole;
  const user = await base44.auth.me().catch(() => null);
  const action = body.action;
  if (action === 'submit') {
    if (body.honeypot) return response({ ok:true });
    const data = normalizeContact(body, true);
    const username = trimField(body.username, 80).replace(/^@/, '').toLowerCase();
    if (!data || !username || body.consent !== true) return response({ error:'Name, valid email and consent are required.' }, 400);
    const profile = await findProfileByUsername(base44, username);
    if (!profile || profile.id !== body.profile_id || !profileOrgOk(profile)) return publicError();
    let grantOk = false;
    if (typeof body.access_grant === 'string' && body.access_grant) {
      const keys = arr(await sr.entities.ProfileAccessKey.filter({ purpose:'profile_grant', active:true }, 'created_date', 1));
      grantOk = await verifyGrant(keys[0]?.secret || '', body.access_grant, profile);
    }
    const access = decideAccess({profile, viewer:user, grantOk});
    if (!visitorAllowed(profile, user, access, body.consent)) return publicError();
    const users = [profile.created_by_id, ...(user?.id ? [user.id] : [])];
    for (const uid of users) {
      const restrictions = arr(await sr.entities.UserRestriction.filter({user_id:uid,active:true}, '-created_date', 50));
      if (activeRestriction(restrictions)) return publicError();
    }
    if (user?.id) {
      const blocks = await Promise.all([
        sr.entities.UserBlock.filter({blocker_user_id:profile.created_by_id,blocked_user_id:user.id}, '-created_date',1),
        sr.entities.UserBlock.filter({blocker_user_id:user.id,blocked_user_id:profile.created_by_id}, '-created_date',1)
      ]);
      if (blocks.some(x=>arr(x).length)) return publicError();
    }
    const scope = { profile_id:profile.id, owner_id:profile.created_by_id, source:'visitor' };
    const recent = await sr.entities.TapContact.count({...scope, created_date:{$gte:new Date(Date.now()-3600000).toISOString()}});
    if (!Number.isFinite(recent) || recent >= 50) return response({error:'Please try again later.'},429);
    const duplicate = arr(await sr.entities.TapContact.filter({...scope,email:data.email,created_date:{$gte:new Date(Date.now()-600000).toISOString()}}, '-created_date', 1));
    if (duplicate.length) return response({ok:true});
    await sr.entities.TapContact.create({...scope,...data,consented_at:new Date().toISOString(),status:'new',tags:[]});
    return response({ok:true});
  }
  if (!user?.id) return response({error:'Sign in to manage contacts.'},401);
  if (!['list','create','update','delete'].includes(action)) return response({error:'Unknown action.'},400);
  const profile = await sr.entities.BaddieProfile.get(trimField(body.profile_id,100)).catch(()=>null);
  if (!profile || !profileOrgOk(profile) || profile.created_by_id !== user.id || profile.member_status === 'suspended') return response({error:'Access denied.'},403);
  const scope = {profile_id:profile.id,owner_id:user.id};
  if (action === 'list') {
    const rows = arr(await sr.entities.TapContact.filter(scope,'-created_date',500)).filter(row=>ownsContact(row,profile,user));
    return response({contacts:rows, limit:500});
  }
  if (action === 'create') {
    const contact = normalizeContact(body.contact);
    if (!contact || body.right_to_store !== true) return response({error:'Name, email or phone, and confirmation of permission are required.'},400);
    const row = await sr.entities.TapContact.create({...scope,...contact,...ownerFields(body.contact),source:'manual'});
    return response({contact:row});
  }
  const row = await sr.entities.TapContact.get(trimField(body.contact_id,100)).catch(()=>null);
  if (!ownsContact(row,profile,user)) return response({error:'Access denied.'},403);
  if (action === 'delete') { await sr.entities.TapContact.delete(row.id); return response({ok:true}); }
  const patch = row.source === 'visitor' ? ownerFields(body.contact) : {...normalizeContact(body.contact),...ownerFields(body.contact)};
  if (row.source === 'manual' && !normalizeContact(body.contact)) return response({error:'Name and valid email or phone are required.'},400);
  const edited = await sr.entities.TapContact.update(row.id,patch);
  return response({contact:edited});
 } catch { return response({error:'Contact service unavailable. No automatic retry.'},500); }
}
