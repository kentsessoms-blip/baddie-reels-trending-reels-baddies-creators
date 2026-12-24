import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { waitUntil } from 'base44:runtime';
import {
  cleanMessageBody,
  messagePreview,
  pairKeyFor,
  canMessage,
  findConversationForPair,
  memberSnapshot,
  otherParticipantId,
  participantIdsOf,
  rows,
  emailMessageAlert,
} from '../../shared/directMessages.ts';
import { isBlockedBetween } from '../../shared/userBlocks.ts';

// Sends one BaddieVibes direct message.
//
// Followers-only and two-party: the caller must be signed in, and a follow
// relationship must exist between the two members (either direction) at the
// moment of sending. A request naming a profile instead of a conversation opens
// the thread as its first message. The recipient is always derived server-side,
// never taken from the caller.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const text = cleanMessageBody(body?.body);
    if (!text) return Response.json({ error: 'empty_message' }, { status: 400 });
    const clientToken = String(body?.client_token || '').slice(0, 80);

    // A double tap or a retry returns the message already stored, so nothing is
    // written twice and the recipient is not alerted twice.
    if (clientToken) {
      const existing = rows(await base44.asServiceRole.entities.DirectMessage.filter({ client_token: clientToken, sender_user_id: user.id }, '-created_date', 1));
      if (existing[0]) {
        const conversation = await base44.asServiceRole.entities.Conversation.get(existing[0].conversation_id).catch(() => null);
        return Response.json({ conversation, message: existing[0], duplicate: true });
      }
    }

    const me = await memberSnapshot(base44, user.id);
    const conversationId = String(body?.conversation_id || '');
    const targetProfileId = String(body?.target_profile_id || '');
    let conversation: any = null;
    let otherId = '';

    if (conversationId) {
      conversation = await base44.asServiceRole.entities.Conversation.get(conversationId)
        .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
      if (!conversation) return Response.json({ error: 'conversation_not_found' }, { status: 404 });
      if (!participantIdsOf(conversation).includes(user.id)) return Response.json({ error: 'not_a_participant' }, { status: 403 });
      otherId = otherParticipantId(conversation, user.id);
    } else {
      let targetUserId = String(body?.target_user_id || '');
      if (targetProfileId) {
        const profile = await base44.asServiceRole.entities.BaddieProfile.get(targetProfileId)
          .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
        if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });
        targetUserId = targetUserId || String(profile.created_by_id || '');
      }
      if (!targetUserId) return Response.json({ error: 'missing_target' }, { status: 400 });
      if (targetUserId === user.id) return Response.json({ error: 'cannot_message_self' }, { status: 400 });
      otherId = targetUserId;
      conversation = await findConversationForPair(base44, pairKeyFor(user.id, otherId));
    }

    // One rule for an existing thread and for a brand new one, checked before
    // anything is written: a refused send leaves no empty conversation behind.
    if (!(await canMessage(base44, user.id, otherId))) {
      const closed = await isBlockedBetween(base44, user.id, otherId);
      return Response.json({ error: closed ? 'messaging_closed' : 'not_following', other_user_id: otherId }, { status: 403 });
    }

    if (!conversation) {
      const other = await memberSnapshot(base44, otherId);
      conversation = await base44.asServiceRole.entities.Conversation.create({
        pair_key: pairKeyFor(user.id, otherId),
        participant_ids: [user.id, otherId],
        participants: [me, other],
        starter_user_id: user.id,
        started_from_profile_id: targetProfileId,
        last_message_at: new Date().toISOString(),
        last_message_preview: '',
        last_sender_user_id: user.id,
        message_count: 0,
        unread_by: [],
      });
    }

    const wasUnread = Array.isArray(conversation?.unread_by) && conversation.unread_by.includes(otherId);
    const preview = messagePreview(text);

    const message = await base44.asServiceRole.entities.DirectMessage.create({
      conversation_id: conversation.id,
      sender_user_id: user.id,
      recipient_user_id: otherId,
      body: text,
      client_token: clientToken,
    });

    const unread = Array.from(new Set([
      ...(Array.isArray(conversation?.unread_by) ? conversation.unread_by.filter((id: string) => id !== user.id) : []),
      otherId,
    ]));
    const updated = await base44.asServiceRole.entities.Conversation.update(conversation.id, {
      pair_key: conversation.pair_key || pairKeyFor(user.id, otherId),
      last_message_at: new Date().toISOString(),
      last_message_preview: preview,
      last_sender_user_id: user.id,
      message_count: Number(conversation?.message_count || 0) + 1,
      unread_by: unread,
    });

    await base44.asServiceRole.entities.VibeNotification.create({
      recipient_user_id: otherId,
      actor_user_id: user.id,
      actor_name: me.display_name,
      type: 'message',
      comment_preview: preview,
      conversation_id: conversation.id,
    });

    // One email per unread conversation, never one per message: a retry, or a
    // burst of messages in a thread the recipient has not opened, cannot re-alert
    // them, and it runs after the response so mail can never fail a send.
    if (!wasUnread) {
      waitUntil(emailMessageAlert(base44, {
        recipientUserId: otherId,
        senderName: me.display_name,
        preview,
        conversationId: conversation.id,
      }));
    }

    return Response.json({ conversation: updated || conversation, message, duplicate: false });
  } catch (error: any) {
    console.log('sendDirectMessage failed:', error?.message || String(error));
    return Response.json({ error: error.message }, { status: 500 });
  }
}