import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getOrCreateMemberIdentity, memberQrUrl } from '../../shared/memberIdentity.ts';
import { canonicalProfileUrl } from '../../shared/profileUrls.ts';

const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);

// Returns the caller's member identity (creating it if missing), plus the
// canonical QR URL, profile share link, and a safe summary of the active
// primary card. Never returns secrets or other members' data.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in to view your member identity.' }, { status: 401 });
    const sr = base44.asServiceRole;
    const profiles = await sr.entities.BaddieProfile.filter({ created_by_id: user.id }, { limit: 1 }).then(arr);
    const profile = profiles[0] || null;
    const identity = await getOrCreateMemberIdentity(sr, user.id, profile?.id || '');

    let primaryCard: any = null;
    if (identity.primary_card_id) {
      primaryCard = await sr.entities.NfcCard.get(identity.primary_card_id).catch(() => null);
      if (primaryCard && (primaryCard.owner_id !== user.id || primaryCard.organization_id !== 'baddietap' || primaryCard.status !== 'active')) primaryCard = null;
    }

    return Response.json({
      member_id: identity.member_id,
      member_number: identity.member_number,
      public_token: identity.public_token,
      qr_url: memberQrUrl(identity.public_token),
      profile_url: profile ? canonicalProfileUrl(profile.username) : '',
      primary_card: primaryCard
        ? { id: primaryCard.id, card_code: primaryCard.card_code, status: primaryCard.status, assigned_username: primaryCard.assigned_username, product_type: primaryCard.product_type }
        : null,
      status: identity.status,
    });
  } catch (error) {
    return Response.json({ error: 'Unable to load member identity.' }, { status: 500 });
  }
}