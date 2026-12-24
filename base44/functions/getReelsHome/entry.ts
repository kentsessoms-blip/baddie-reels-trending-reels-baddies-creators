import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import {
  publicReelFilter,
  reelGates,
  toFeedReel,
  reelViewCounts,
  profileIsFeedEligible,
  reelHasRenderableMedia,
  REEL_CATEGORY,
  REEL_STATUS_PUBLISHED,
  REEL_TRENDING_WINDOW_HOURS,
} from '../../shared/reels.ts';
import { ensureReelThumbnails } from '../../shared/reelThumbnail.ts';
import { blockedUserIds } from '../../shared/userBlocks.ts';
import { publicMemberLocation } from '../../shared/memberLocation.ts';

// BaddieReels.tv homepage data.
//
// Every number and every row here is derived from stored records: published
// reels a human approved, from profiles that are genuinely public, with view
// counts taken from real de-duplicated plays. A section with nothing real to
// show is returned empty (or left out) so the page can say so honestly — never
// filled with invented creators, counts or badges.

const REEL_LIMIT = 60;
const ROW_REELS = 10;
const ROW_CREATORS = 6;
const RISING_FOLLOWER_CEILING = 100;

// A row only exists when enough real content sits behind it. One card, or a
// ranking built on a handful of plays, reads as a thin directory, so the row is
// left out entirely instead of shown weakly.
const MIN_ROW_ITEMS = 3;
const MIN_WEEK_PLAYS = 10;
const MIN_TOP_FOLLOWERS = 10;

function creatorCard(profile: any, followerCount: number) {
  const loc = publicMemberLocation(profile);
  return {
    profile_id: profile.id,
    username: profile.username || null,
    display_name: profile.display_name || null,
    photo_url: profile.photo_url || null,
    verified: !!profile.verified,
    // Already part of the visitor-facing profile projection; the home cards
    // need it to offer the real Follow and Message actions.
    created_by_id: profile.created_by_id || null,
    ...loc,
    followers: Math.max(0, Number(followerCount || 0)),
  };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    const { config } = await loadShortsConfig(base44);
    const gates = reelGates(config, user);
    if (!gates.live) {
      return Response.json({ live: false, reason: gates.reason });
    }

    // ── published, playable, publicly viewable reels ────────────────────────
    const page: any = await base44.asServiceRole.entities.BaddieLink.filter(publicReelFilter(null), {
      sort: '-created_date',
      limit: REEL_LIMIT,
    });
    const published = (page.items || []).filter(
      (link: any) =>
        link.enabled !== false &&
        link.reel_status === REEL_STATUS_PUBLISHED &&
        link.category === REEL_CATEGORY &&
        reelHasRenderableMedia(link)
    );

    const profileIds = Array.from(new Set(published.map((l: any) => l.profile_id).filter(Boolean)));
    const profiles: any[] = profileIds.length
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 100)
      : [];
    const profileById = new Map<string, any>((profiles || []).map((p: any) => [p.id, p]));

    const blockedIds = await blockedUserIds(base44, user?.id);
    const eligible = published.filter((link: any) => {
      const profile = profileById.get(link.profile_id);
      return profileIsFeedEligible(profile) && !blockedIds.has(String(profile.created_by_id));
    });
    await ensureReelThumbnails(base44, eligible);

    const viewCounts = await reelViewCounts(base44, eligible.map((l: any) => l.id));
    const reels = eligible.map((link: any) => toFeedReel(link, profileById.get(link.profile_id), viewCounts.get(link.id) || 0));

    // One deterministic order for the whole page: a creator-pinned reel first,
    // then newest. Every module slices this single list, so the same reel can
    // never appear in two places at once.
    reels.sort((a: any, b: any) => {
      const pinned = Number(!!b.pinned) - Number(!!a.pinned);
      return pinned || new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
    });

    // ── real signals: plays in the rolling window, real follower counts ─────
    const windowStart = new Date(Date.now() - REEL_TRENDING_WINDOW_HOURS * 3600 * 1000).toISOString();
    const trendById = new Map<string, number>();
    try {
      const agg: any = await base44.asServiceRole.entities.ShortViewEvent.aggregate({
        query: {
          event_type: 'play',
          surface: { $in: ['reels_feed', 'profile'] },
          created_date: { $gte: windowStart },
        },
        groupBy: 'short_id',
        sort: '-count',
        limit: 200,
      });
      for (const row of agg?.rows || []) {
        const id = String(row.short_id || '');
        if (id) trendById.set(id, Number(row.count || 0));
      }
    } catch {
      trendById.clear();
    }

    const followerCounts = new Map<string, number>();
    try {
      const agg: any = await base44.asServiceRole.entities.Follow.aggregate({ groupBy: 'profile_id' });
      for (const row of agg?.rows || []) {
        const id = String(row.profile_id || '');
        if (id) followerCounts.set(id, Number(row.count || 0));
      }
    } catch {
      followerCounts.clear();
    }

    // ── creator roster: the people behind real published reels, plus the
    //    profiles whose verification an admin actually granted ──────────────
    const roster = new Map<string, any>();
    const addCreator = (profile: any) => {
      if (!profile?.id || blockedIds.has(String(profile.created_by_id))) return null;
      if (!roster.has(profile.id)) {
        roster.set(profile.id, {
          ...creatorCard(profile, followerCounts.get(profile.id) || 0),
          reel_count: 0,
          view_count: 0,
          week_plays: 0,
        });
      }
      return roster.get(profile.id);
    };

    for (const reel of reels) {
      const creator = addCreator(profileById.get(reel.creator?.profile_id));
      if (!creator) continue;
      creator.reel_count += 1;
      creator.view_count += Math.max(0, Number(reel.view_count || 0));
      creator.week_plays += trendById.get(reel.id) || 0;
    }

    let verifiedProfiles: any[] = [];
    try {
      verifiedProfiles = await base44.asServiceRole.entities.BaddieProfile.filter(
        { visibility: 'public', verified: true, is_age_restricted: { $ne: true }, adults_only: { $ne: true } },
        '-created_date',
        40
      );
    } catch {
      verifiedProfiles = [];
    }
    for (const profile of verifiedProfiles || []) addCreator(profile);

    const creators = Array.from(roster.values()).filter((c) => c.username);

    // ── sections ────────────────────────────────────────────────────────────
    const hasWeights = trendById.size > 0;
    const trendingReels = reels
      .filter((reel: any) => (hasWeights ? (trendById.get(reel.id) || 0) > 0 : Number(reel.tap_count || 0) > 0))
      .slice()
      .sort((a: any, b: any) => {
        const delta = hasWeights
          ? (trendById.get(b.id) || 0) - (trendById.get(a.id) || 0)
          : Number(b.tap_count || 0) - Number(a.tap_count || 0);
        return delta || new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      .slice(0, ROW_REELS);

    const latestReels = reels
      .slice()
      .sort((a: any, b: any) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime())
      .slice(0, ROW_REELS);

    // Featured Baddies: editorial picks an admin marked featured/pinned, from
    // creators who consented to discovery. There is no paid placement while
    // checkout is switched off, so this is never labelled as sold.
    let featured: any[] = [];
    try {
      const rows: any[] = await base44.asServiceRole.entities.ShowcaseProfile.filter(
        { organization_id: 'baddietap', showcase_status: 'approved', discovery_opt_in: true },
        '-display_order',
        40
      );
      featured = (rows || [])
        .filter((row: any) => (row.featured === true || row.pinned === true) && !blockedIds.has(String(row.user_id)))
        .slice(0, ROW_CREATORS)
        .map((row: any) => ({
          profile_id: row.profile_id,
          username: row.username || null,
          display_name: row.display_name || null,
          photo_url: row.photo_url || null,
          verified: !!row.verified,
          location: row.city_visible ? [row.city, row.country].filter(Boolean).join(', ') : row.country || '',
          followers: followerCounts.get(row.profile_id) || 0,
          placement: 'editorial',
        }))
        .filter((row: any) => row.username);
    } catch {
      featured = [];
    }

    const verifiedCreators = creators
      .filter((c) => c.verified)
      .sort((a, b) => b.view_count - a.view_count || b.followers - a.followers)
      .slice(0, ROW_CREATORS);

    // "Of the week" needs a real field of creators and a meaningful number of
    // plays behind the winner, never one play from one person.
    const weekLeaders = creators
      .filter((c) => c.week_plays > 0)
      .sort((a, b) => b.week_plays - a.week_plays || b.view_count - a.view_count);
    const baddieOfWeek =
      weekLeaders.length >= MIN_ROW_ITEMS && (weekLeaders[0]?.week_plays || 0) >= MIN_WEEK_PLAYS
        ? weekLeaders[0]
        : null;

    const worldwide = creators
      .filter((c) => c.country_code)
      .sort((a, b) => b.view_count - a.view_count || b.followers - a.followers)
      .slice(0, ROW_CREATORS);

    const rising = creators
      .filter((c) => c.reel_count > 0 && c.view_count > 0 && c.followers <= RISING_FOLLOWER_CEILING)
      .sort((a, b) => b.view_count - a.view_count)
      .slice(0, ROW_CREATORS);

    const mostFollowed = creators
      .filter((c) => c.followers > 0)
      .sort((a, b) => b.followers - a.followers)
      .slice(0, ROW_CREATORS);

    // "Near you" uses the viewer's own saved location, and only at the
    // precision that member already chose to show.
    let viewerProfile: any = null;
    if (user?.id) {
      const own: any[] = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
      viewerProfile = own?.[0] || null;
    }
    const viewerLoc = publicMemberLocation(viewerProfile || {});
    const nearYou = viewerLoc.country_code
      ? creators
          .filter((c) =>
            viewerLoc.city ? c.city === viewerLoc.city : c.country_code === viewerLoc.country_code
          )
          .sort((a, b) => b.view_count - a.view_count)
          .slice(0, ROW_CREATORS)
      : [];

    const sections: any[] = [];
    const push = (section: any, minItems = MIN_ROW_ITEMS) => {
      if (!section.items || section.items.length < minItems) return;
      sections.push(section);
    };

    push({ key: 'trending', title: 'Trending Reels', kind: 'reels', items: trendingReels, href: '/reels?tab=trending' });
    push({
      key: 'featured',
      title: 'Featured Baddies',
      subtitle: 'Picked by the BaddieReels team. No paid placement while checkout is off.',
      kind: 'creators',
      tone: 'gold',
      items: featured,
    });
    push({ key: 'latest', title: 'Latest Reels', kind: 'reels', items: latestReels, href: '/reels?tab=latest' });
    push({ key: 'verified', title: 'Verified Baddies', subtitle: 'Identity checked and approved by our team.', kind: 'creators', items: verifiedCreators });
    if (baddieOfWeek) {
      sections.push({
        key: 'baddie_of_week',
        title: 'Baddie of the Week',
        subtitle: 'Most-watched creator over the last seven days.',
        kind: 'feature',
        items: [baddieOfWeek],
      });
    }
    sections.push({
      key: 'near_you',
      title: 'Baddies Near You',
      kind: 'creators',
      items: nearYou,
      needs_location: !viewerLoc.country_code,
      empty_note: viewerLoc.country_code
        ? 'No creators in your area yet.'
        : 'Choose your city to see creators near you.',
    });
    push({ key: 'worldwide', title: 'Baddies Worldwide', kind: 'creators', items: worldwide });
    push({ key: 'rising', title: 'Rising Stars', subtitle: 'Real views, still growing.', kind: 'creators', items: rising });
    // "Most followed" only means something once real follow counts exist.
    if ((mostFollowed[0]?.followers || 0) >= MIN_TOP_FOLLOWERS) {
      push({ key: 'most_followed', title: 'Most Followed Baddies', kind: 'creators', items: mostFollowed });
    }

    // The homepage's single creator row: people with something real to show —
    // a published reel or a real follower count — deduplicated and ordered by
    // real activity.
    const discoveryCreators = creators
      .filter((c) => c.reel_count > 0 || c.followers > 0)
      .sort(
        (a, b) =>
          b.view_count - a.view_count ||
          b.followers - a.followers ||
          String(a.username).localeCompare(String(b.username))
      )
      .slice(0, 12);

    // ── places: only locations that actually hold creators ─────────────────
    const placeMap = new Map<string, any>();
    for (const creator of creators) {
      if (!creator.country_code) continue;
      const country = new Intl.DisplayNames(['en'], { type: 'region' }).of(creator.country_code) || creator.country_code;
      if (!placeMap.has(creator.country_code)) {
        placeMap.set(creator.country_code, { country_code: creator.country_code, country, count: 0, creators: [], cities: new Map() });
      }
      const entry = placeMap.get(creator.country_code);
      entry.count += 1;
      entry.creators.push(creator);
      if (creator.city) {
        const key = creator.city.toLowerCase();
        if (!entry.cities.has(key)) entry.cities.set(key, { city: creator.city, state_code: creator.state_code || '', count: 0, creators: [] });
        const city = entry.cities.get(key);
        city.count += 1;
        city.creators.push(creator);
      }
    }
    const places = Array.from(placeMap.values())
      .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country))
      .map((entry: any) => ({
        country_code: entry.country_code,
        country: entry.country,
        count: entry.count,
        creators: entry.creators,
        cities: Array.from(entry.cities.values()).sort((a: any, b: any) => b.count - a.count || a.city.localeCompare(b.city)),
      }));

    return Response.json({
      live: true,
      viewer: {
        signed_in: !!user?.id,
        username: viewerProfile?.username || null,
        has_location: !!viewerLoc.country_code,
        city: viewerLoc.city || '',
        country_code: viewerLoc.country_code || '',
      },
      sections,
      creators: discoveryCreators,
      all_reels: reels,
      places,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}