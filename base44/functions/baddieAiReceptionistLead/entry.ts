import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import { ensureAiConfig, loadAssistantConfig, featureEnabled, AI_ORG } from '../../shared/aiConfig.ts';
import { checkVisitorLead, recordUsage } from '../../shared/aiUsage.ts';
import { clampText } from '../../shared/aiEngine.ts';
import { screenText, redactedExcerpt, hashVisitor, clientIp, honeypotTripped, tooFast, looksAutomated } from '../../shared/aiGuard.ts';
import { findProfileByUsername } from '../../shared/profileLookup.ts';

// Receptionist lead capture — the visitor hands over their details after (or
// instead of) asking a question. Saved straight into the owner's existing
// Contacts tab as a ContactLead with source 'ai_receptionist'.
//
// Spam prevention is layered: a hidden honeypot field, a minimum time on the
// form, per-IP and per-profile daily caps, content screening, and a
// 'bot_suspected' flag for the human review queue when the submission looks
// automated (a real person can still be looking at it, so it is flagged, not
// silently assumed).
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase().slice(0, 40);
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    // Bots trip the honeypot or "type" faster than a human can. Both are dropped
    // with the same friendly response a human would see, and logged nowhere.
    if (honeypotTripped(body?.trap) || tooFast(body?.elapsed_ms)) {
      return Response.json({ ok: true });
    }

    const { config } = await ensureAiConfig(base44);
    if (!featureEnabled(config, 'receptionist') || config.receptionist_collect_leads === false) {
      return Response.json({ error: 'This profile is not collecting details right now.' }, { status: 403 });
    }

    const profile = await findProfileByUsername(base44, username);
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });
    const visibility = profile.visibility || (profile.is_private ? 'private' : 'public');
    if (visibility !== 'public') {
      return Response.json({ error: 'This profile is not collecting details right now.' }, { status: 403 });
    }

    const assistant = await loadAssistantConfig(base44, profile.id);
    if (!assistant || assistant.collect_leads === false) {
      return Response.json({ error: 'This profile is not collecting details right now.' }, { status: 403 });
    }

    const entitlement = await entitlementFor(base44, { userId: profile.created_by_id, profile });
    if (!entitlement.premium) {
      return Response.json({ error: 'This profile is not collecting details right now.' }, { status: 403 });
    }

    const ipHash = await hashVisitor(clientIp(req), String(profile.organization_id || AI_ORG));
    const rate = await checkVisitorLead({ base44, ipHash, profileId: profile.id, config });
    if (!rate.allowed) {
      return Response.json({ error: rate.message, code: rate.code }, { status: 429 });
    }

    const name = clampText(body?.name, 80);
    const email = clampText(body?.email, 160).toLowerCase();
    const interest = clampText(body?.interest, 160);
    const message = clampText(body?.message, 600);
    const requestType = body?.request_type === 'booking' ? 'booking' : 'contact';
    const preferredDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body?.preferred_date || '')) ? String(body.preferred_date) : '';
    const preferredTime = clampText(body?.preferred_time, 80);
    if (!name || !email) return Response.json({ error: 'Add your name and email.' }, { status: 400 });
    if (requestType === 'booking' && (!interest || !preferredDate)) {
      return Response.json({ error: 'Choose a service and preferred date.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return Response.json({ error: 'That email address does not look right.' }, { status: 400 });
    }

    const screen = screenText(`${interest} ${message}`, 'public');
    if (!screen.allowed) {
      return Response.json({ error: screen.reason, code: 'blocked_by_safety' }, { status: 403 });
    }

    const suspicious = looksAutomated(`${name} ${interest} ${message}`);
    const lead = await base44.asServiceRole.entities.ContactLead.create({
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      name,
      email,
      phone: '',
      message: [interest ? `Interested in: ${interest}` : '', message].filter(Boolean).join('\n'),
      source: requestType === 'booking' ? 'booking_request' : 'ai_receptionist',
      request_type: requestType,
      interest,
      preferred_date: preferredDate,
      preferred_time: preferredTime,
      booking_status: 'requested',
    });

    if (suspicious) {
      await base44.asServiceRole.entities.AiModerationFlag.create({
        organization_id: AI_ORG,
        source: 'automated_screen',
        owner_user_id: profile.created_by_id,
        profile_id: profile.id,
        profile_username: username,
        feature: 'receptionist_lead',
        reason: 'bot_suspected',
        excerpt: redactedExcerpt(`${name} / ${interest} / ${message}`, 300),
        status: 'open',
        action_taken: 'none',
      }).catch(() => null);
    }

    await recordUsage(base44, {
      user_id: profile.created_by_id,
      profile_id: profile.id,
      feature: 'receptionist_lead',
      source: 'visitor',
      status: suspicious ? 'flagged' : 'completed',
      visitor_ip_hash: ipHash,
      block_reason: suspicious ? 'bot_suspected' : '',
    });

    return Response.json({ ok: true, lead_id: lead?.id || null });
  } catch (error) {
    return Response.json({ error: 'We could not save your details. Please try again.' }, { status: 500 });
  }
}