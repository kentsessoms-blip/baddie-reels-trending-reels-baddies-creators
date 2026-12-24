import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { locationTags } from '../../shared/memberLocation.ts';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import {
  detectReel,
  feedEligibility,
  REEL_CATEGORY,
  REEL_PLATFORM_LABELS,
  REEL_STATUS_DRAFT,
  REEL_STATUS_PENDING,
  REEL_STATUS_PUBLISHED,
  REEL_THEMES,
} from '../../shared/reels.ts';
import {
  alreadyScreened,
  clearModerationFields,
  moderationFields,
  screenVibeForFeed,
  VIBE_AI_VERDICT_REVIEW,
  VIBE_AI_VERDICT_SAFE,
} from '../../shared/vibeModeration.ts';
import { notifyAdminsOfPendingVibe } from '../../shared/vibeReviewNotify.ts';
import { publishReelToFeed } from '../../shared/reelPublish.ts';
import { createOwnedReel } from '../../shared/reelRecord.ts';

// A member's own Reels: create, edit, reorder, remove, submit to the public
// feed, and pin (Premium).
//
// Every reel mutation goes through here so the platform, embed URL and review
// state are always derived server-side. A member cannot mark their own reel
// published, and changing a published reel's link sends it back to the queue.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const { config } = await loadShortsConfig(base44);

    const loadOwnReel = async (reelId: string) => {
      if (!reelId) return null;
      // Read with the service role and re-verify ownership below, so the caller's
      // row is only ever their own — RLS alone is not treated as the check.
      const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: reelId, category: REEL_CATEGORY }, '-created_date', 1);
      const reel = rows[0];
      if (!reel) return null;
      if (reel.created_by_id !== user.id && user.role !== 'admin') return null;
      return reel;
    };

    const loadOwnProfile = async (profileId: string) => {
      if (!profileId) return null;
      // Same rule as loadOwnReel: service-role read plus an explicit owner/admin
      // check, so admin support flows keep working and nothing else is exposed.
      const rows = await base44.asServiceRole.entities.BaddieProfile.filter({ id: profileId }, '-created_date', 1);
      const profile = rows[0];
      if (!profile) return null;
      if (profile.created_by_id !== user.id && user.role !== 'admin') return null;
      return profile;
    };

    const hasPremium = async (profile: any) => {
      const entitlement = await entitlementFor(base44, { userId: profile?.created_by_id || user.id, profile });
      // Vibes access = paid Premium OR an active First-1000 Vibes trial. The
      // trial unlocks Vibes mutations only; AI and the Store gate on `premium`.
      return !!entitlement?.vibes_access;
    };

    // BaddieVibes is a Premium-or-Vibes-trial feature (owner decision): a free
    // member can neither add nor change a vibe. Enforced here on every mutation,
    // never in the UI, so a member who downgrades or whose trial expires loses
    // the ability immediately while the vibes stay stored for when they upgrade.
    // Admins keep access so review-queue and support work stays possible.
    const MUTATING_ACTIONS = ['create', 'update', 'remove', 'reorder', 'submit', 'unsubmit', 'pin', 'unpin', 'schedule', 'unschedule'];
    if (MUTATING_ACTIONS.includes(action) && user.role !== 'admin') {
      const ownProfileRows = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
      const ownProfile = ownProfileRows[0] || null;
      if (!(await hasPremium(ownProfile))) {
        return Response.json({ error: 'premium_required', required_plan: 'premium' }, { status: 403 });
      }
    }

    if (action === 'create') {
      const profile = await loadOwnProfile(String(body?.profile_id || ''));
      if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });

      const detected = detectReel(String(body?.url || ''));
      if (!detected) return Response.json({ error: 'unsupported_reel_link', supported: REEL_PLATFORM_LABELS }, { status: 400 });

      const title = String(body?.title || '').trim().slice(0, 80);
      const theme = REEL_THEMES.includes(String(body?.theme || '')) ? String(body.theme) : 'lifestyle';
      const thumbnail = String(body?.thumbnail || '').trim().slice(0, 500);
      const caption = String(body?.caption || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 1000);

      const created = await createOwnedReel(base44, {
        profile_id: profile.id,
        ...locationTags(profile),
        profile_visibility: profile.visibility || (profile.is_private ? 'private' : 'public'),
        profile_is_age_restricted: !!profile.is_age_restricted,
        category: REEL_CATEGORY,
        label: title || REEL_PLATFORM_LABELS[detected.platform] || 'BaddieVibe',
        subtitle: theme,
        url: detected.url,
        reel_thumbnail: thumbnail || detected.thumbnail_url || '',
        description: caption,
        enabled: true,
        order: Number(body?.order || 0) || 0,
      }, {
        reel_platform: detected.platform,
        reel_video_id: detected.video_id,
        reel_embed_url: detected.embed_url,
        reel_status: REEL_STATUS_DRAFT,
      });
      return Response.json({ reel: created, needs_review: false });
    }

    if (action === 'update') {
      const reel = await loadOwnReel(String(body?.reel_id || ''));
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });

      const changes: any = {};
      let requeued = false;

      if (body?.title !== undefined) {
        const title = String(body.title || '').trim().slice(0, 80);
        if (title) changes.label = title;
      }
      if (body?.thumbnail !== undefined) {
        changes.reel_thumbnail = String(body.thumbnail || '').trim().slice(0, 500);
      }
      if (body?.caption !== undefined) {
        changes.description = String(body.caption || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 1000);
      }
      if (body?.theme !== undefined && REEL_THEMES.includes(String(body.theme))) {
        changes.subtitle = String(body.theme);
      }
      if (body?.url !== undefined) {
        const detected = detectReel(String(body.url || ''));
        if (!detected) return Response.json({ error: 'unsupported_reel_link', supported: REEL_PLATFORM_LABELS }, { status: 400 });
        const targetChanged = detected.video_id !== reel.reel_video_id || detected.platform !== reel.reel_platform;
        changes.url = detected.url;
        changes.reel_platform = detected.platform;
        changes.reel_video_id = detected.video_id;
        changes.reel_embed_url = detected.embed_url;
        if (changes.reel_thumbnail === undefined && detected.thumbnail_url) changes.reel_thumbnail = detected.thumbnail_url;
        if (targetChanged && (reel.reel_status === REEL_STATUS_PUBLISHED || reel.reel_status === REEL_STATUS_PENDING)) {
          // A different video needs a fresh look before it returns, so the stored
          // screening is cleared rather than left attached to the old video.
          changes.reel_status = REEL_STATUS_PENDING;
          changes.reel_submitted_at = new Date().toISOString();
          changes.reel_review_note = '';
          Object.assign(changes, clearModerationFields());
          requeued = true;
        }
      }

      const updated = await base44.asServiceRole.entities.BaddieLink.update(reel.id, changes);
      if (requeued) await notifyAdminsOfPendingVibe(base44, updated, 'The video link changed, so this vibe needs a fresh review.');
      return Response.json({ reel: updated, requeued });
    }

    if (action === 'remove') {
      const reel = await loadOwnReel(String(body?.reel_id || ''));
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });
      await base44.entities.BaddieLink.delete(reel.id);
      return Response.json({ removed: true });
    }

    if (action === 'reorder') {
      const items = Array.isArray(body?.items) ? body.items.slice(0, 50) : [];
      const ids = items.map((item: any) => String(item?.id || '')).filter(Boolean);
      if (!ids.length) return Response.json({ error: 'missing_items' }, { status: 400 });
      // Scoped to the caller: only their own vibes can be reordered.
      const mine = await base44.entities.BaddieLink.filter({ id: { $in: ids }, category: REEL_CATEGORY, created_by_id: user.id }, '-created_date', 100);
      const allowed = new Set((mine || []).map((r: any) => r.id));
      const updates = items
        .filter((item: any) => allowed.has(String(item.id)))
        .map((item: any, index: number) => ({ id: String(item.id), order: index }));
      if (updates.length) await base44.entities.BaddieLink.bulkUpdate(updates);
      return Response.json({ updated: updates.length });
    }

    if (action === 'submit' || action === 'unsubmit') {
      const reel = await loadOwnReel(String(body?.reel_id || ''));
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });

      if (action === 'unsubmit') {
        const updated = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
          reel_status: REEL_STATUS_DRAFT,
          reel_submitted_at: '',
          reel_review_note: '',
        });
        return Response.json({ reel: updated, needs_review: false });
      }

      // Eligibility, the automated first pass and the review queue all live in
      // one shared rule, so a scheduled publish and this manual one cannot differ.
      const outcome = await publishReelToFeed(base44, reel, config);
      if (outcome.error) {
        const status = outcome.error === 'profile_not_found' ? 404 : 403;
        return Response.json({ error: outcome.error }, { status });
      }
      // Publishing now supersedes any pending schedule for this vibe.
      await base44.entities.VibeSchedule.updateMany(
        { vibe_id: reel.id, status: 'scheduled' },
        { $set: { status: 'canceled' } }
      ).catch(() => {});
      return Response.json({ reel: outcome.reel, needs_review: outcome.needs_review, ai_review: outcome.ai_review });
    }

    if (action === 'schedule' || action === 'unschedule') {
      const reel = await loadOwnReel(String(body?.reel_id || ''));
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });

      if (action === 'unschedule') {
        // Withdrawing a schedule only cancels it: the vibe itself stays untouched.
        await base44.entities.VibeSchedule.updateMany(
          { vibe_id: reel.id, status: 'scheduled' },
          { $set: { status: 'canceled' } }
        );
        return Response.json({ schedule: null });
      }

      if (reel.reel_status === REEL_STATUS_PUBLISHED) {
        return Response.json({ error: 'already_published' }, { status: 400 });
      }

      const when = new Date(String(body?.publish_at || ''));
      if (!Number.isFinite(when.getTime())) return Response.json({ error: 'invalid_schedule' }, { status: 400 });
      // Always in the future, and never further out than a year.
      if (when.getTime() < Date.now() + 60 * 1000) return Response.json({ error: 'schedule_too_soon' }, { status: 400 });
      if (when.getTime() > Date.now() + 365 * 24 * 3600 * 1000) return Response.json({ error: 'schedule_too_far' }, { status: 400 });

      // The same eligibility gate a manual submission passes, checked now so
      // nobody queues a publish that could never happen.
      const profile = await loadOwnProfile(reel.profile_id);
      if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });
      const feedGate = feedEligibility(profile);
      if (!feedGate.eligible) return Response.json({ error: feedGate.reason }, { status: 403 });

      const existing = await base44.entities.VibeSchedule.filter(
        { vibe_id: reel.id, status: 'scheduled' },
        '-created_date',
        10
      );
      const schedule = existing[0]
        ? await base44.entities.VibeSchedule.update(existing[0].id, { publish_at: when.toISOString() })
        : await base44.entities.VibeSchedule.create({
            vibe_id: reel.id,
            owner_id: user.id,
            profile_id: reel.profile_id,
            publish_at: when.toISOString(),
            status: 'scheduled',
            result: '',
          });

      // One schedule per vibe: any older pending rows are withdrawn.
      const stale = existing.slice(1).map((row: any) => row.id);
      if (stale.length) {
        await base44.entities.VibeSchedule.updateMany(
          { id: { $in: stale } },
          { $set: { status: 'canceled' } }
        );
      }

      return Response.json({ schedule });
    }

    if (action === 'pin' || action === 'unpin') {
      const reel = await loadOwnReel(String(body?.reel_id || ''));
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });

      const profile = await loadOwnProfile(reel.profile_id);
      if (!(await hasPremium(profile))) return Response.json({ error: 'premium_required' }, { status: 403 });

      const pin = action === 'pin';
      const updated = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
        reel_pinned: pin,
        reel_pinned_at: pin ? new Date().toISOString() : '',
      });
      return Response.json({ reel: updated });
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}