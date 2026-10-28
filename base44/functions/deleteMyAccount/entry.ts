import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { deleteMemberData } from '../../shared/deleteMemberData.ts';

export default async function(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(error => error.status === 401 ? null : Promise.reject(error));
    if (!user?.id) return Response.json({ error: 'Sign in to delete your account.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    if (body.confirm !== true || body.confirmation !== 'DELETE') {
      return Response.json({ error: 'Both deletion confirmations are required.' }, { status: 400 });
    }
    // Never accept a client-selected account or profile ID.
    if (body.user_id || body.profile_id) return Response.json({ error: 'Only your own account can be deleted.' }, { status: 400 });
    // The platform cannot remove an app owner. Protect all administrator accounts
    // before removing ANY data, since ownership is not exposed by the user SDK.
    if (user.role === 'admin') {
      return Response.json({ error: 'Administrator accounts are protected. Transfer app ownership if applicable, then have another administrator change your account to a regular member before deleting it.' }, { status: 403 });
    }
    await deleteMemberData(base44.asServiceRole.entities, user.id);
    await base44.asServiceRole.entities.User.delete(user.id);
    return Response.json({ deleted: true });
  } catch (error) {
    console.error('Account deletion failed', { message: error.message });
    return Response.json({ error: 'Deletion could not finish. Please retry to complete removal of your account.' }, { status: 500 });
  }
}