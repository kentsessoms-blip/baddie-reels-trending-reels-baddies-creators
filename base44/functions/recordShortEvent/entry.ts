import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import { bumpUsage } from '../../shared/shortsQuota.ts';
import { EVENT_WEIGHTS, dedupeKey } from '../../shared/shortsRanking.ts';

// Batched, de-duplicated engagement + playback analytics.
// - Max 6 events per request; unique per (short, viewer, type) for view/replay/share.
// - Like and save are toggles with a real uniqueness constraint.
// - Weights come from the shared ranking table, never from the client.
// - Counters are denormalized on the short for feed ranking.

const VIEW_TYPES = ['impression', 'play', '3_second_view', '25_percent', '50_percent', '75_percent', 'completed', 'replay'];
const TOGGLE_TYPES = ['like', 'save'];
const COUNTER_FIELD: Record<string, string> = {
  impression: 'impression_count',
  play: 'play_count',
  '3_second_view': 'view_3s_count',
  '25_percent': 'view_25_count',
  '50_percent': 'view_50_count',
  '75_percent': 'view_75_count',
  completed: 'completion_count',
  replay: 'replay_count',
  share: 'share_count',
  follow_after_view: 'follow_count',
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const shortId = String(body?.short_id || '');
    if (!shortId) return Response.json({ error: 'missing_short_id' }, { status: 400 });

    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ error: entitlement.reason }, { status: 403 });

    const shortRows = await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1);
    const short = shortRows[0];
    if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
    if (short.status === 'removed' || short.status === 'failed') {
      return Response.json({ error: 'unavailable' }, { status: 410 });
    }

    const requested = Array.isArray(body?.events) ? body.events.slice(0, 6) : [];
    const types = requested
      .map((e: any) => String(e?.type || ''))
      .filter((t: string) => VIEW_TYPES.includes(t) || TOGGLE_TYPES.includes(t) || t === 'share' || t === 'follow_after_view');

    const surface = ['for_you', 'following', 'trending', 'profile', 'detail', 'share'].includes(body?.surface)
      ? body.surface
      : 'for_you';
    const viewerKey = String(body?.viewer_session || user.id).slice(0, 80);
    const deviceType = ['mobile', 'tablet', 'desktop'].includes(body?.device_type) ? body.device_type : undefined;

    let written = 0;
    let blockedByAnalyticsOff = false;

    for (const type of types) {
      if (TOGGLE_TYPES.includes(type)) {
        const existing = await base44.asServiceRole.entities.ShortEngagement.filter(
          { short_id: shortId, user_id: user.id, type },
          '-created_date',
          1
        );
        if (existing.length) {
          await base44.asServiceRole.entities.ShortEngagement.delete(existing[0].id);
          await base44.asServiceRole.entities.BaddieShort.updateMany(
            { id: shortId },
            { $inc: { [COUNTER_FIELD[type]]: -1 } }
          );
        } else {
          await base44.asServiceRole.entities.ShortEngagement.create({
            organization_id: SHORTS_ORG_ID,
            short_id: shortId,
            short_creator_user_id: short.creator_user_id,
            user_id: user.id,
            type,
            dedupe_key: dedupeKey(shortId, user.id, type),
            source: surface,
            device_type: deviceType,
          });
          await base44.asServiceRole.entities.BaddieShort.updateMany(
            { id: shortId },
            { $inc: { [COUNTER_FIELD[type]]: 1 } }
          );
        }
        written += 1;
        continue;
      }

      if (!config.analytics_enabled) {
        blockedByAnalyticsOff = true;
        continue;
      }

      const key = dedupeKey(shortId, `${user.id}:${viewerKey}`, type);
      const existingEvent = await base44.asServiceRole.entities.ShortViewEvent.filter({ dedupe_key: key }, '-created_date', 1);
      if (existingEvent.length) continue;

      await base44.asServiceRole.entities.ShortViewEvent.create({
        organization_id: SHORTS_ORG_ID,
        short_id: shortId,
        short_creator_user_id: short.creator_user_id,
        viewer_user_id: user.id,
        viewer_session: viewerKey,
        event_type: type,
        weight: Number(EVENT_WEIGHTS[type] ?? 0),
        dedupe_key: key,
        surface,
        device_type: deviceType,
        consent_basis: 'account_terms',
      });
      await base44.asServiceRole.entities.BaddieShort.updateMany(
        { id: shortId },
        { $inc: { [COUNTER_FIELD[type]]: 1 } }
      );
      written += 1;
    }

    if (written) await bumpUsage(base44, user.id, { events_recorded: written });

    const refreshed = (await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1))[0] || short;
    const state = await base44.asServiceRole.entities.ShortEngagement.filter(
      { short_id: shortId, user_id: user.id, type: { $in: TOGGLE_TYPES } },
      '-created_date',
      5
    );

    return Response.json({
      recorded: written,
      analytics_disabled: blockedByAnalyticsOff,
      viewer: {
        liked: state.some((s: any) => s.type === 'like'),
        saved: state.some((s: any) => s.type === 'save'),
      },
      counts: {
        likes: Number(refreshed.like_count || 0),
        comments: Number(refreshed.comment_count || 0),
        shares: Number(refreshed.share_count || 0),
        saves: Number(refreshed.save_count || 0),
      },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}