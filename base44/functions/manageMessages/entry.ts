import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  canMessage,
  CONVERSATION_PAGE_SIZE,
  cursorPage,
  MESSAGE_PAGE_SIZE,
  otherParticipant,
  otherParticipantId,
  participantIdsOf,
  memberSnapshot,
  findConversationForPair,
  pairKeyFor,
} from '../../shared/directMessages.ts';
import { hasBlocked } from '../../shared/userBlocks.ts';

// Reads the caller's own inbox and threads, and marks what they have opened as
// read. Every conversation here is scoped to the signed-in member: the inbox is
// queried by their participation, and a thread is refused outright when they are
// not one of its two participants.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'inbox');
    // Which page of history: absent means the newest one.
    const cursor = typeof body?.cursor === 'string' && body.cursor ? body.cursor : undefined;

    if (action === 'admin_target') {
      if (user.role !== 'admin') return Response.json({ error: 'admin_required' }, { status: 403 });
      const targetId = typeof body?.target_user_id === 'string' ? body.target_user_id : '';
      if (!/^[a-zA-Z0-9_-]{12,64}$/.test(targetId)) return Response.json({ error: 'missing_target' }, { status: 400 });
      if (targetId === user.id) return Response.json({ error: 'cannot_message_self' }, { status: 400 });
      const target = await base44.asServiceRole.entities.User.get(targetId)
        .catch((e: any) => e.status === 404 ? null : Promise.reject(e));
      if (!target) return Response.json({ error: 'member_not_found' }, { status: 404 });
      const conversation = await findConversationForPair(base44, pairKeyFor(user.id, targetId));
      return Response.json({ conversation_id: conversation?.id || null, other: await memberSnapshot(base44, targetId) });
    }

    if (action === 'unread') {
      const unread = await base44.asServiceRole.entities.Conversation.count({
        participant_ids: { $in: [user.id] },
        unread_by: { $in: [user.id] },
      });
      return Response.json({ unread: unread || 0 });
    }

    if (action === 'thread') {
      const conversationId = String(body?.conversation_id || '');
      if (!conversationId) return Response.json({ error: 'missing_conversation_id' }, { status: 400 });

      const conversation = await base44.asServiceRole.entities.Conversation.get(conversationId)
        .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
      if (!conversation) return Response.json({ error: 'conversation_not_found' }, { status: 404 });
      if (!participantIdsOf(conversation).includes(user.id)) return Response.json({ error: 'not_a_participant' }, { status: 403 });

      // The newest page of the history, oldest first. `next_cursor` asks for the
      // page before it, so a long conversation reads all the way back.
      const page = cursorPage(await base44.asServiceRole.entities.DirectMessage.filter(
        { conversation_id: conversationId },
        { sort: '-created_date', limit: MESSAGE_PAGE_SIZE, cursor },
      ));
      const messages = page.items.slice().reverse();

      // Opening the thread is what marks it read, on both the messages and the
      // conversation row, so the badge and the thread can never disagree. The
      // unread ones are taken from the window already loaded rather than
      // re-queried: an `$exists: false` filter matches nothing on this entity, and
      // the badge itself follows the conversation flag above, so nothing here
      // depends on how far back the history goes.
      const unreadMessages = messages.filter((item: any) => !item.read_at && String(item.recipient_user_id) === user.id);
      if (unreadMessages.length) {
        const readAt = new Date().toISOString();
        await base44.asServiceRole.entities.DirectMessage.bulkUpdate(unreadMessages.map((item: any) => ({ id: item.id, read_at: readAt })));
        unreadMessages.forEach((item: any) => { item.read_at = readAt; });
      }
      if (Array.isArray(conversation.unread_by) && conversation.unread_by.includes(user.id)) {
        await base44.asServiceRole.entities.Conversation.update(conversationId, {
          unread_by: conversation.unread_by.filter((id: string) => id !== user.id),
        });
      }

      const otherId = otherParticipantId(conversation, user.id);
      return Response.json({
        conversation,
        messages,
        other: otherParticipant(conversation, user.id),
        can_reply: await canMessage(base44, user.id, otherId),
        // Only the caller's own block is reported, never that they were blocked.
        blocked_by_me: await hasBlocked(base44, user.id, otherId),
        next_cursor: page.next_cursor,
      });
    }

    // Newest conversation first, one page at a time. The unread figure is a count
    // over the whole account, so the badge stays right however much of the list is
    // loaded; the per-row flag only marks the threads on screen.
    const page = cursorPage(await base44.asServiceRole.entities.Conversation.filter(
      { participant_ids: { $in: [user.id] } },
      { sort: '-last_message_at', limit: CONVERSATION_PAGE_SIZE, cursor },
    ));
    const unreadCount = await base44.asServiceRole.entities.Conversation.count({
      participant_ids: { $in: [user.id] },
      unread_by: { $in: [user.id] },
    });
    const items = page.items.map((conversation: any) => ({
      id: conversation.id,
      other: otherParticipant(conversation, user.id),
      last_message_at: conversation.last_message_at || conversation.updated_date || conversation.created_date || '',
      preview: String(conversation.last_message_preview || ''),
      last_sender_user_id: String(conversation.last_sender_user_id || ''),
      unread: Array.isArray(conversation.unread_by) && conversation.unread_by.includes(user.id),
      message_count: Number(conversation.message_count || 0),
    }));
    return Response.json({ items, unread: unreadCount || 0, next_cursor: page.next_cursor });
  } catch (error: any) {
    console.log('manageMessages failed:', error?.message || String(error));
    return Response.json({ error: error.message }, { status: 500 });
  }
}