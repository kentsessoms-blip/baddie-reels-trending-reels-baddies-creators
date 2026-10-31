import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => e.status === 401 ? null : Promise.reject(e));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json().catch(() => ({}));
    const { vibe_id, status, decision_at } = body;
    if (typeof vibe_id !== 'string' || !vibe_id || vibe_id.length > 80 || !['published', 'rejected'].includes(status) || typeof decision_at !== 'string' || !Number.isFinite(Date.parse(decision_at))) {
      return Response.json({ error: 'Invalid review event' }, { status: 400 });
    }
    const reel = await base44.asServiceRole.entities.BaddieLink.get(vibe_id).catch((e) => e.status === 404 ? null : Promise.reject(e));
    if (!reel || reel.category !== 'reel') return Response.json({ skipped: 'vibe_not_found' });
    if (reel.reel_status !== status) return Response.json({ skipped: 'superseded_decision' });
    const eventKey = `${vibe_id}:${status}:${new Date(decision_at).toISOString()}`;
    const existing = await base44.asServiceRole.entities.VibeNotification.filter({ event_key: eventKey }, { limit: 1 });
    if (existing.items.length) return Response.json({ skipped: 'already_notified' });
    const recipient = reel.created_by_id;
    if (!recipient) return Response.json({ skipped: 'creator_missing' });
    const notification = await base44.asServiceRole.entities.VibeNotification.create({
      recipient_user_id: recipient,
      actor_user_id: reel.reel_reviewed_by || 'baddievibes-review',
      actor_name: 'BaddieVibes',
      type: status === 'published' ? 'review_approved' : 'review_rejected',
      vibe_id: reel.id,
      vibe_title: String(reel.label || 'Your vibe').slice(0, 160),
      review_note: String(reel.reel_review_note || '').slice(0, 300),
      reviewed_at: new Date(decision_at).toISOString(),
      event_key: eventKey,
    });
    return Response.json({ notified: true, notification_id: notification.id });
  } catch (error) {
    console.error('notify_vibe_review_failed', error.message);
    return Response.json({ error: 'Could not save review notification' }, { status: 500 });
  }
}