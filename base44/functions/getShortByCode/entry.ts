import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, publicConfigView } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement, entitlementView } from '../../shared/shortsAccess.ts';

// Safe, unauthenticated-friendly read for the stable /short/{code} share route.
// It NEVER returns playback credentials or protected data — only enough for a
// correct safe state plus the share page CTAs.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const code = String(body?.code || '').trim().toUpperCase();
    if (!code) return Response.json({ state: 'not_found' }, { status: 400 });

    const { config } = await loadShortsConfig(base44);
    const rows = await base44.asServiceRole.entities.BaddieShort.filter({ short_code: code }, '-created_date', 1);
    const short = rows[0];
    if (!short) return Response.json({ state: 'not_found' });

    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }
    const entitlement = user ? await getShortsEntitlement(base44, user, config) : null;

    const meta = {
      short_code: short.short_code,
      caption: short.caption || '',
      hashtags: short.hashtags || [],
      cover_url: short.cover_url || null,
      thumbnail_url: short.thumbnail_url || null,
      duration: Number(short.duration || 0),
      published_at: short.published_at || short.created_date || null,
      mux_playback_id: short.mux_playback_policy === 'public' ? short.mux_playback_id || null : null,
      creator: { username: short.creator_username || null, display_name: null, photo_url: null },
      counts: { likes: Number(short.like_count || 0), comments: Number(short.comment_count || 0), views: Number(short.play_count || 0) },
    };

    const publiclyPlayable = short.status === 'published' && short.visibility === 'public' && short.moderation_cleared;

    if (short.status === 'removed') return Response.json({ state: 'removed', short: meta, config: publicConfigView(config) });
    if (short.status === 'failed') return Response.json({ state: 'unavailable', short: meta, config: publicConfigView(config) });

    if (!user) {
      return Response.json({
        state: publiclyPlayable ? 'sign_in_required' : 'unavailable',
        message: publiclyPlayable ? 'Sign in to watch Baddie Shorts.' : null,
        short: meta,
        config: publicConfigView(config),
      });
    }
    if (entitlement && !entitlement.allowed) {
      return Response.json({
        state: 'restricted',
        reason: entitlement.reason,
        entitlement: entitlementView(entitlement),
        short: meta,
        config: publicConfigView(config),
      });
    }

    const isOwner = short.creator_user_id === user.id;
    const isAdmin = user.role === 'admin';

    if (short.status === 'uploading' || short.status === 'processing') {
      return Response.json({ state: isOwner || isAdmin ? 'processing_owner' : 'processing', short: meta, config: publicConfigView(config) });
    }
    if (short.status === 'pending_review') {
      return Response.json({ state: isOwner || isAdmin ? 'pending_review_owner' : 'pending_review', short: meta, config: publicConfigView(config) });
    }
    if (!publiclyPlayable && !isOwner && !isAdmin) {
      return Response.json({ state: 'unavailable', short: meta, config: publicConfigView(config) });
    }

    const profile = short.creator_username
      ? (await base44.asServiceRole.entities.BaddieProfile.filter({ username: short.creator_username }, '-created_date', 1))[0] || null
      : null;
    const profilePublic = profile && (profile.visibility || (profile.is_private ? 'private' : 'public')) === 'public';

    return Response.json({
      state: 'playable',
      short_id: short.id,
      short: {
        ...meta,
        creator: {
          user_id: short.creator_user_id,
          profile_id: profilePublic ? profile.id : null,
          username: short.creator_username || null,
          display_name: profilePublic ? profile.display_name : null,
          photo_url: profilePublic ? profile.photo_url : null,
          verified: profilePublic && profile.verified === true,
          profile_gated: !profilePublic,
        },
        duration: Number(short.duration || 0),
        aspect_ratio: short.aspect_ratio || '9:16',
        captions_url: short.captions_url || null,
        comments_enabled: short.comments_enabled !== false,
        is_own: isOwner,
      },
      entitlement: entitlementView(entitlement),
      config: publicConfigView(config),
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}