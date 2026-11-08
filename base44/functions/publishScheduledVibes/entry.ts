import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { publishReelToFeed } from '../../shared/reelPublish.ts';
import { REEL_CATEGORY, REEL_STATUS_PUBLISHED } from '../../shared/reels.ts';

// Publishes the BaddieVibes whose scheduled time has arrived.
//
// Called by the "Publish Scheduled Vibes" workflow every five minutes. A
// schedule is claimed by moving it out of `scheduled` before the publish runs,
// so a second run (or a retry) can never publish the same vibe twice, and a
// cancelled or rescheduled one is simply no longer due.

const BATCH = 25;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'not_signed_in' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'forbidden' }, { status: 403 });

    const nowIso = new Date().toISOString();
    const due = await base44.asServiceRole.entities.VibeSchedule.filter(
      { status: 'scheduled', publish_at: { $lte: nowIso } },
      'publish_at',
      BATCH
    );

    if (!due?.length) return Response.json({ processed: 0, results: [] });

    const { config } = await loadShortsConfig(base44);
    const results: any[] = [];

    for (const schedule of due) {
      // Re-read under the service role: the schedule may have been cancelled,
      // rescheduled or already claimed since the list was built.
      const fresh = (
        await base44.asServiceRole.entities.VibeSchedule.filter({ id: schedule.id }, '-created_date', 1)
      )?.[0];
      if (!fresh || fresh.status !== 'scheduled') {
        results.push({ id: schedule.id, skipped: 'not_scheduled' });
        continue;
      }
      if (new Date(fresh.publish_at).getTime() > Date.now()) {
        results.push({ id: schedule.id, skipped: 'rescheduled' });
        continue;
      }

      const claimed = await base44.asServiceRole.entities.VibeSchedule.update(fresh.id, {
        status: 'done',
        processed_at: new Date().toISOString(),
      });

      const reel = (
        await base44.asServiceRole.entities.BaddieLink.filter(
          { id: fresh.vibe_id, category: REEL_CATEGORY },
          '-created_date',
          1
        )
      )?.[0];

      if (!reel || reel.created_by_id !== fresh.owner_id) {
        await base44.asServiceRole.entities.VibeSchedule.update(claimed.id, { result: 'vibe_not_found' });
        results.push({ id: schedule.id, result: 'vibe_not_found' });
        continue;
      }

      if (reel.reel_status === REEL_STATUS_PUBLISHED) {
        await base44.asServiceRole.entities.VibeSchedule.update(claimed.id, { result: 'published' });
        results.push({ id: schedule.id, result: 'already_live' });
        continue;
      }

      const outcome = await publishReelToFeed(base44, reel, config);
      const result = outcome.error
        ? outcome.error
        : outcome.needs_review
          ? 'pending_review'
          : 'published';
      await base44.asServiceRole.entities.VibeSchedule.update(claimed.id, { result });
      results.push({ id: schedule.id, result });
    }

    return Response.json({ processed: results.length, results });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}