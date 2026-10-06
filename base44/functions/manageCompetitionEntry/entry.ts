import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, NC_CITIES, canSubmitEntry, audit,
} from '../../shared/competition.ts';

// Member entry management + admin entry review.
// actions: getMine | create | withdraw | list(admin) | setStatus(admin)
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'getMine';
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    if (action === 'getMine') {
      const res = await base44.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, created_by_id: user.id },
        { limit: 50, sort: '-created_date' }
      );
      return Response.json({ entries: res.items || [] });
    }

    if (action === 'create') {
      const roundId = String(body.round_id || '');
      const cityKey = String(body.city_key || '').toLowerCase();
      const contestBio = String(body.contest_bio || '').slice(0, 500);
      const competitionConsent = !!body.competition_consent;
      const publicityConsent = !!body.publicity_consent;
      const consentedFields = Array.isArray(body.consented_fields) ? body.consented_fields : ['display_name', 'photo_url', 'city', 'state', 'contest_bio'];

      if (!competitionConsent) {
        return Response.json({ error: 'Competition visibility consent is required to enter.' }, { status: 400 });
      }
      const city = NC_CITIES.find((c) => c.city_key === cityKey);
      if (!city) return Response.json({ error: 'Select a valid North Carolina city.' }, { status: 400 });

      const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
      );
      const round = roundRes.items && roundRes.items[0];
      if (!round) return Response.json({ error: 'Round not found.' }, { status: 404 });

      const configRes = await base44.asServiceRole.entities.CompetitionConfig.filter(
        { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY }, { limit: 1 }
      );
      const config = configRes.items && configRes.items[0] || {};
      if (!canSubmitEntry(round, config)) {
        return Response.json({ error: 'Entry is not open for this round.' }, { status: 403 });
      }
      if (round.state_code && round.state_code !== city.state_code) {
        return Response.json({ error: 'City does not match this round.' }, { status: 400 });
      }
      if (round.round_type === 'city' && round.city_key && round.city_key !== city.city_key) {
        return Response.json({ error: 'This round is for a different city.' }, { status: 400 });
      }

      // Member's OWN BaddieProfile — scoped to organization_id AND authenticated
      // ownership. Never the first organization profile. A member cannot enter
      // using another member's profile or photo.
      const profRes = await base44.entities.BaddieProfile.filter(
        { organization_id: ORGANIZATION_ID, created_by_id: user.id }, { limit: 5, sort: '-created_date' }
      );
      const profile = (profRes.items || [])[0];
      if (!profile) return Response.json({ error: 'Create your BaddieLink profile first.' }, { status: 404 });

      // One entry per round per member.
      const existingRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, round_id: roundId, created_by_id: user.id }, { limit: 5 }
      );
      const existing = (existingRes.items || []).find((e) => e.status !== 'withdrawn');
      if (existing) {
        return Response.json({ error: 'You already have an entry for this round.', entry_id: existing.id }, { status: 409 });
      }

      const entry = await base44.entities.CompetitionEntry.create({
        organization_id: ORGANIZATION_ID,
        round_id: roundId,
        competition_key: COMPETITION_KEY,
        user_id: user.id,
        profile_id: profile.id,
        username: profile.username,
        display_name: profile.display_name,
        photo_url: profile.photo_url,
        state_code: city.state_code,
        state_name: city.state_name,
        city_key: city.city_key,
        city_name: city.city_name,
        contest_bio: contestBio,
        consented_fields: consentedFields,
        competition_consent: competitionConsent,
        publicity_consent: publicityConsent,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      });
      await audit(base44, 'entry.create', 'success', `round=${roundId} city=${city.city_key}`, { actor_user_id: user.id, actor_role: 'member', target_type: 'entry', target_id: entry.id });
      return Response.json({ entry });
    }

    if (action === 'withdraw') {
      const entryId = String(body.entry_id || '');
      const res = await base44.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, id: entryId }, { limit: 1 }
      );
      const entry = res.items && res.items[0];
      if (!entry) return Response.json({ error: 'Entry not found.' }, { status: 404 });
      await base44.entities.CompetitionEntry.update(entry.id, { status: 'withdrawn' });
      await audit(base44, 'entry.withdraw', 'success', `entry=${entry.id}`, { actor_user_id: user.id, actor_role: 'member', target_type: 'entry', target_id: entry.id });
      return Response.json({ ok: true });
    }

    // Admin-only actions
    if (user.role !== 'admin') return Response.json({ error: 'Admin only' }, { status: 403 });

    if (action === 'list') {
      const res = await base44.asServiceRole.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, round_id: String(body.round_id || '') },
        { limit: Number(body.limit) || 50, sort: '-created_date' }
      );
      return Response.json({ entries: res.items || [] });
    }

    if (action === 'setStatus') {
      const entryId = String(body.entry_id || '');
      const status = String(body.status || '');
      if (!['approved', 'rejected', 'disqualified', 'submitted'].includes(status)) {
        return Response.json({ error: 'Invalid status.' }, { status: 400 });
      }
      const res = await base44.asServiceRole.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, id: entryId }, { limit: 1 }
      );
      const entry = res.items && res.items[0];
      if (!entry) return Response.json({ error: 'Entry not found.' }, { status: 404 });
      const update: any = { status, reviewed_by: user.id, reviewed_at: new Date().toISOString() };
      if (status === 'disqualified') update.disqualified_reason = String(body.reason || '').slice(0, 300);
      if (body.review_note) update.review_note = String(body.review_note).slice(0, 300);
      await base44.asServiceRole.entities.CompetitionEntry.update(entry.id, update);
      await audit(base44, 'entry.setStatus', 'success', `entry=${entry.id} status=${status}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'entry', target_id: entry.id });
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}