import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID,
  CANDIDATE_POOL,
  SHOWCASE_STATUS,
  AUDIENCE_FRESH_DAYS,
  asArray,
  buildPublicCard,
  clampLimit,
  isFresh,
  isGeographicallyEligible,
  isShowcaseEligible,
  loadShowcaseConfig,
  normalizeCity,
  normalizeCountryCode,
  normalizeRegion,
  publicCompetitionState,
} from '../../shared/showcase.ts';
import { publicReelFilter, reelHasRenderableMedia } from '../../shared/reels.ts';
import { blockedUserIds } from '../../shared/userBlocks.ts';

// Public, sanitized discovery feed for every BaddieLink showcase surface
// (homepage, region, country, state, city, college collections, future
// BaddestBaddie.com contract). One implementation, parameterised by query.
//
// Only approved + explicitly opted-in member records are readable, the profile
// is re-checked on every request, and only the sanctioned promotional fields
// are projected. Reads are bounded and cursor-paginated.

const SCOPES = ['featured', 'for_you', 'country', 'region', 'city', 'state', 'college', 'all'];

function emptyFor(scope: string, label: string) {
  if (scope === 'country') return `No BaddieLink members from ${label || 'this country'} have opted into discovery yet.`;
  if (scope === 'region') return `No BaddieLink members from ${label || 'this region'} have opted into discovery yet.`;
  if (scope === 'city') return `No BaddieLink members in ${label || 'this city'} have opted into discovery yet.`;
  if (scope === 'state') return `No BaddieLink members in ${label || 'this state or region'} have opted into discovery yet.`;
  return 'No Baddies have opted into discovery yet. Be the first — create your BaddieLink and turn on discovery.';
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let viewer: any = null;
    try {
      viewer = await base44.auth.me();
    } catch {
      viewer = null;
    }

    const body = await req.json().catch(() => ({}));
    const config = await loadShowcaseConfig(base44);

    if (!config.showcase_enabled) {
      return Response.json({
        state: 'disabled',
        scope: 'featured',
        items: [],
        has_more: false,
        next_cursor: null,
        note: 'BaddieLink discovery is paused right now. Check back soon.',
        competition: publicCompetitionState(config),
      });
    }

    const scope = SCOPES.includes(body?.scope) ? body.scope : 'featured';
    const limit = clampLimit(body?.limit);
    const offset = Math.max(0, Math.min(600, Number(body?.offset) || 0));

    const query: Record<string, any> = {
      organization_id: ORGANIZATION_ID,
      discovery_opt_in: true,
      showcase_status: SHOWCASE_STATUS.APPROVED,
    };

    // Explicit, member-controlled community membership; never inferred from bio or location.
    if (body?.collection === 'trucker') query.trucker_opt_in = true;

    let note = '';
    let label = '';
    let personalizationUnavailable = false;

    if (scope === 'country') {
      const code = normalizeCountryCode(body?.country_code);
      if (!code) {
        return Response.json({ state: 'empty', scope, items: [], has_more: false, next_cursor: null, note: 'Pick a country to see the Baddies there.', competition: publicCompetitionState(config) });
      }
      query.country_code = code;
      label = String(body?.country_label || code);
    } else if (scope === 'region') {
      const region = normalizeRegion(body?.region);
      if (!region) {
        return Response.json({ state: 'empty', scope, items: [], has_more: false, next_cursor: null, note: 'Pick a region to see the Baddies there.', competition: publicCompetitionState(config) });
      }
      // Regional grouping is an explicit, documented grouping key on the record
      // (a country can legitimately belong to more than one group).
      query.region_keys = region;
      label = String(body?.region_label || region);
    } else if (scope === 'city') {
      const { cityKey, city } = normalizeCity(body?.city);
      if (!cityKey) {
        return Response.json({ state: 'empty', scope, items: [], has_more: false, next_cursor: null, note: 'Choose a city to see the Baddies there. We never use your device location.', competition: publicCompetitionState(config) });
      }
      query.city_key = cityKey;
      label = city;
      const code = normalizeCountryCode(body?.country_code);
      if (code) query.country_code = code;
    } else if (scope === 'state') {
      const stateKey = String(body?.admin_region || '').trim().toLowerCase().slice(0, 80);
      if (!stateKey) {
        return Response.json({ state: 'empty', scope, items: [], has_more: false, next_cursor: null, note: 'Choose a state, province or region to see the Baddies there.', competition: publicCompetitionState(config) });
      }
      query.admin_region_key = stateKey;
      label = String(body?.admin_region || '');
      const code = normalizeCountryCode(body?.country_code);
      if (code) query.country_code = code;
    } else if (scope === 'college') {
      if (!config.college_collections_enabled) {
        return Response.json({ state: 'unavailable', scope, items: [], has_more: false, next_cursor: null, note: 'College and HBCU collections are not open yet.', competition: publicCompetitionState(config) });
      }
      const collegeId = String(body?.college_id || '').trim().slice(0, 64);
      if (!collegeId) {
        return Response.json({ state: 'empty', scope, items: [], has_more: false, next_cursor: null, note: 'Pick a college to see its Baddies.', competition: publicCompetitionState(config) });
      }
      query.college_id = collegeId;
      query.college_verified = true;
    } else if (scope === 'for_you') {
      if (!viewer) {
        personalizationUnavailable = true;
        note = 'Sign in for a personalised feed. Showing featured Baddies instead.';
      }
    }

    if (body?.view === 'avatar_rail' && Array.isArray(body.showcase_ids)) {
      const ids = body.showcase_ids.slice(0, 16).filter((id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id));
      if (!ids.length) return Response.json({ items: [], has_more: false, next_cursor: null });
      query.id = { $in: ids };
    }
    const pool = asArray(await base44.asServiceRole.entities.ShowcaseProfile.filter(query, '-updated_date', CANDIDATE_POOL));
    if (!pool.length) {
      return Response.json({
        state: 'empty',
        scope,
        items: [],
        has_more: false,
        next_cursor: null,
        note: emptyFor(scope, label),
        competition: publicCompetitionState(config),
      });
    }

    // Deterministic order: pinned, then featured, then the admin display order,
    // then username — so pages never shuffle between requests.
    const ordered = [...pool].sort((a: any, b: any) => {
      const pinned = (a.pinned === true ? 0 : 1) - (b.pinned === true ? 0 : 1);
      if (pinned) return pinned;
      const featured = (a.featured === true ? 0 : 1) - (b.featured === true ? 0 : 1);
      if (featured) return featured;
      const order = Number(b.display_order || 0) - Number(a.display_order || 0);
      if (order) return order;
      return String(a.username || '').localeCompare(String(b.username || ''));
    });

    const profileIds = ordered.map((row: any) => row.profile_id).filter(Boolean);
    const profiles = profileIds.length
      ? asArray(await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 200))
      : [];
    const profileById: Record<string, any> = {};
    for (const p of profiles) profileById[p.id] = p;

    // A signed-in viewer is never shown back to herself, and nobody in a block
    // relationship with her is listed in either direction. Evaluated here rather
    // than in the browser so those rows never leave the server at all.
    const excludedUserIds = new Set<string>();
    if (viewer?.id) {
      excludedUserIds.add(String(viewer.id));
      if (body?.view === 'avatar_rail') {
        for (const id of await blockedUserIds(base44, viewer.id)) excludedUserIds.add(id);
      } else {
        const [blockedByViewer, blockingViewer] = await Promise.all([
          asArray(await base44.asServiceRole.entities.UserBlock.filter({ blocker_user_id: viewer.id }, '-created_date', 200).catch(() => [])),
          asArray(await base44.asServiceRole.entities.UserBlock.filter({ blocked_user_id: viewer.id }, '-created_date', 200).catch(() => [])),
        ]);
        for (const block of [...blockedByViewer, ...blockingViewer]) {
          if (block?.blocker_user_id) excludedUserIds.add(String(block.blocker_user_id));
          if (block?.blocked_user_id) excludedUserIds.add(String(block.blocked_user_id));
        }
      }
    }

    // Geographic placement is a second, separate check: a member is only listed
    // at the precision she authorised, so a private location never appears in a
    // country, region, state or city scope, and a country-only member is never
    // placed in a state or city one.
    //
    // Note the empty states below are deliberately worded identically whether
    // the pool was empty, everyone failed eligibility, or everyone hid her
    // location: the response must never let a caller infer that a hidden member
    // exists in that place.
    const eligible = ordered.filter((row: any) =>
      isShowcaseEligible(row, profileById[row.profile_id]).eligible &&
      isGeographicallyEligible(row, scope) &&
      !excludedUserIds.has(String(profileById[row.profile_id]?.created_by_id || ''))
    );
    if (body?.view === 'avatar_rail') {
      const owners = new Set();
      const members = eligible.map((row) => profileById[row.profile_id]).filter((profile) => {
        if (!profile.created_by_id || owners.has(profile.created_by_id)) return false;
        owners.add(profile.created_by_id);
        return true;
      });
      const page = members.slice(offset, offset + limit);
      const hasMore = members.length > offset + limit;
      const since = new Date(Date.now() - 7 * 86400000).toISOString();
      const reels = page.length ? asArray(await base44.asServiceRole.entities.BaddieLink.filter({
        ...publicReelFilter(), profile_id: { $in: page.map(({ id }) => id) },
        $or: [{ reel_reviewed_at: { $gte: since } }, { reel_submitted_at: { $gte: since } }],
      }, '-created_date', 100)).filter(reelHasRenderableMedia) : [];
      const audiences = reels.length ? asArray(await base44.asServiceRole.entities.VibeAudience.filter({ vibe_id: { $in: reels.map(({ id }) => id) } }, '-created_date', 100)) : [];
      const restricted = new Set(audiences.filter(({ audience }) => audience && audience !== 'public').map(({ vibe_id }) => vibe_id));
      const recent = new Set(reels.filter(({ id }) => !restricted.has(id)).map(({ profile_id }) => profile_id));
      return Response.json({
        items: page.map(({ id, username, display_name, photo_url }) => ({ id, username, display_name, photo_url, has_recent_reel: recent.has(id) })),
        has_more: hasMore, next_cursor: hasMore ? String(offset + limit) : null,
      });
    }
    if (!eligible.length) {
      return Response.json({
        state: 'empty',
        scope,
        items: [],
        has_more: false,
        next_cursor: null,
        note: emptyFor(scope, label),
        competition: publicCompetitionState(config),
      });
    }

    const page = eligible.slice(offset, offset + limit);
    const hasMore = eligible.length > offset + limit;

    // Audience metrics: only connections authorized under a provider's terms,
    // with a fresh server-fetched count. Never a self-entered or stale number.
    const pageProfileIds = page.map((row: any) => row.profile_id).filter(Boolean);
    const connections = pageProfileIds.length
      ? asArray(await base44.asServiceRole.entities.AudienceConnection.filter({ profile_id: { $in: pageProfileIds } }, '-updated_date', 200))
      : [];
    const connectionsByProfile: Record<string, any[]> = {};
    for (const c of connections) {
      if (c.authorized !== true || c.connection_status !== 'connected' || c.follower_count === null || c.follower_count === undefined) continue;
      if (!isFresh(c.fetched_at, AUDIENCE_FRESH_DAYS)) continue;
      if (!(Number(c.follower_count) > 0)) continue;
      if (c.consent_granted !== true) continue;
      if (!connectionsByProfile[c.profile_id]) connectionsByProfile[c.profile_id] = [];
      connectionsByProfile[c.profile_id].push(c);
    }

    const audienceFor = (row: any) => {
      if (!config.audience_metrics_enabled) return null;
      if (row.audience_mode !== 'largest' && row.audience_mode !== 'combined') return null;
      const rows = connectionsByProfile[row.profile_id] || [];
      if (!rows.length) return null;
      if (row.audience_mode === 'combined') {
        if (rows.length < 2) {
          const only = rows[0];
          return {
            mode: 'largest',
            value: Number(only.follower_count),
            providers: [only.provider],
            provider: only.provider,
            label: only.metric_label === 'subscribers' ? 'subscribers' : 'followers',
            updated_at: only.fetched_at,
            note: `Largest authorized audience, from ${only.provider}.`,
          };
        }
        const value = rows.reduce((sum: number, r: any) => sum + Number(r.follower_count || 0), 0);
        const providers = Array.from(new Set(rows.map((r: any) => r.provider)));
        const newest = rows.map((r: any) => r.fetched_at).sort().slice(-1)[0] || null;
        return {
          mode: 'combined',
          value,
          providers,
          label: 'combined followers + subscribers',
          updated_at: newest,
          note: 'Combined reach adds up the audiences we can read from authorized networks. It is not deduplicated and is not a count of unique people.',
        };
      }
      const top = rows.reduce((a: any, b: any) => (Number(b.follower_count) > Number(a.follower_count) ? b : a));
      return {
        mode: 'largest',
        value: Number(top.follower_count),
        providers: [top.provider],
        provider: top.provider,
        label: top.metric_label === 'subscribers' ? 'subscribers' : 'followers',
        updated_at: top.fetched_at,
        note: `Largest authorized audience, from ${top.provider}.`,
      };
    };

    // Real internal BaddieLink follower counts — counted from the Follow entity,
    // not a self-entered or external number. One aggregate call for the whole page.
    const followAgg = pageProfileIds.length
      ? await base44.asServiceRole.entities.Follow.aggregate({ query: { profile_id: { $in: pageProfileIds } }, groupBy: 'profile_id' }).catch(() => null)
      : null;
    const followsByProfile: Record<string, number> = {};
    for (const r of (followAgg?.rows || [])) {
      followsByProfile[r.profile_id] = Number(r.count || 0);
    }

    const competition = publicCompetitionState(config);
    const votesFor = (row: any) => {
      if (!competition.voting_open) return null;
      if (row.competition_enrolled !== true) return null;
      if (row.competition_key !== competition.competition_key) return null;
      return {
        total: Number(row.votes_total || 0),
        rank: config.public_leaderboard_enabled && Number(row.rank_position) > 0 ? Number(row.rank_position) : null,
        competition_key: row.competition_key,
      };
    };

    // The viewer's own follow state for this page — read through her user-scoped
    // client, so RLS can only ever return her own follow records. It is the one
    // relationship fact a suggestion card is allowed to show; nothing inferred.
    const viewerFollows = new Set<string>();
    if (viewer?.id && pageProfileIds.length) {
      const ownFollows = asArray(await base44.entities.Follow.filter({ follower_user_id: viewer.id }, '-created_date', 200).catch(() => []));
      for (const record of ownFollows) if (record?.profile_id) viewerFollows.add(String(record.profile_id));
    }

    const items = page.map((row: any) => ({
      ...buildPublicCard({
        showcase: row,
        profile: profileById[row.profile_id],
        audience: audienceFor(row),
        votes: votesFor(row),
        baddielink_followers: followsByProfile[row.profile_id] || 0,
      }),
      viewer_following: !!viewer?.id && viewerFollows.has(String(row.profile_id)),
    }));

    return Response.json({
      state: 'ok',
      scope,
      items,
      has_more: hasMore,
      next_cursor: hasMore ? String(offset + limit) : null,
      personalization_unavailable: personalizationUnavailable,
      note,
      competition,
      // Only reported outside a geographic scope: in a country, region, state or
      // city scope the raw pool also contains members who hid their location, so
      // a pool flag there would say something about records nobody may see.
      pool_limited: !['country', 'region', 'state', 'city'].includes(scope) && pool.length >= CANDIDATE_POOL,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}