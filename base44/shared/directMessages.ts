import { isBlockedBetween } from './userBlocks.ts';

// Shared rules for BaddieVibes direct messages.
//
// Messaging is followers-only and two-party: a member may message a creator they
// follow, and that creator may reply. The rule is re-checked on every send, so
// unfollowing closes the conversation again. Every decision lives here so the
// send path and the read path can never disagree about who may talk to whom.

export const MESSAGE_MAX_LENGTH = 2000;
export const MESSAGE_PREVIEW_LENGTH = 140;
// A creator's history is longer than one screen. The newest page loads on its own
// and older pages are asked for by cursor, so opening the inbox never pulls a
// whole message history at once.
export const MESSAGE_PAGE_SIZE = 50;
export const CONVERSATION_PAGE_SIZE = 30;
// Deep links in an alert email must point at the live app, never a guessed host.
// It opens the inbox screen, which reads ?thread=<id> and lands on that thread.
export const MESSAGES_URL = 'https://baddie.id/messages';

/** Service-role queries answer with an array or a page depending on the call. */
export function rows(result: any): any[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  return [];
}

/**
 * One normalized cursor page from a service-role filter, whatever shape it
 * answers (a bare array when the call had no options, a page object when it did).
 * `next_cursor` is null on the last page, which is how the client knows to stop
 * offering the earlier history.
 */
export function cursorPage(result: any) {
  const items = rows(result);
  return {
    items,
    next_cursor: result?.has_more ? (result?.next_cursor || null) : null,
  };
}

/** Stable key for the unordered pair, so a thread is never created twice. */
export function pairKeyFor(a: string, b: string): string {
  return [String(a || ''), String(b || '')].sort().join('::').slice(0, 80);
}

export function participantIdsOf(conversation: any): string[] {
  return Array.isArray(conversation?.participant_ids) ? conversation.participant_ids.map(String) : [];
}

export function otherParticipantId(conversation: any, userId: string): string {
  return participantIdsOf(conversation).find((id) => id !== userId) || '';
}

export function cleanMessageBody(raw: any): string {
  return String(raw ?? '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MESSAGE_MAX_LENGTH);
}

/** One short, single-line preview for the inbox row, the alert and the email. */
export function messagePreview(body: any): string {
  const flat = String(body || '').replace(/\s+/g, ' ').trim();
  return flat.length > MESSAGE_PREVIEW_LENGTH ? `${flat.slice(0, MESSAGE_PREVIEW_LENGTH - 1)}…` : flat;
}

/** The name shown for the other side: their profile first, the account second. */
export function displayNameFor(user: any, profile: any): string {
  return String(profile?.display_name || profile?.username || user?.full_name || 'A Baddie');
}

export async function memberSnapshot(base44: any, userId: string) {
  const [profiles, account] = await Promise.all([
    base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: userId }, '-created_date', 1).then(rows).catch(() => []),
    base44.asServiceRole.entities.User.get(userId).catch(() => null),
  ]);
  const profile = profiles[0] || null;
  return {
    user_id: String(userId),
    username: String(profile?.username || ''),
    display_name: displayNameFor(account, profile),
    photo_url: String(profile?.photo_url || ''),
  };
}

/** What the inbox shows for the other participant of a conversation. */
export function otherParticipant(conversation: any, userId: string) {
  const otherId = otherParticipantId(conversation, userId);
  const list = Array.isArray(conversation?.participants) ? conversation.participants : [];
  const snapshot = list.find((item: any) => String(item?.user_id) === otherId) || {};
  return {
    user_id: otherId,
    username: String(snapshot.username || ''),
    display_name: String(snapshot.display_name || snapshot.username || 'A Baddie'),
    photo_url: String(snapshot.photo_url || ''),
  };
}

/**
 * Either member follows the other, and neither has blocked the other: a fan can
 * open a conversation with a creator they follow, and the creator can reply.
 */
export async function canMessage(base44: any, a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const accounts = await Promise.all([a, b].map((id) => base44.asServiceRole.entities.User.get(id)
    .catch((e: any) => e.status === 404 ? null : Promise.reject(e))));
  if (!accounts[0] || !accounts[1]) return false;
  // Only a server-verified admin can initiate a member conversation without a follow.
  if (accounts[0].role === 'admin') return true;
  // A block closes the conversation for both members, whoever follows whom.
  if (await isBlockedBetween(base44, a, b)) return false;
  // A member can reply after this admin has actually contacted them, not simply
  // by supplying an admin's ID or by creating an empty conversation.
  if (accounts[1].role === 'admin') {
    const thread = await findConversationForPair(base44, pairKeyFor(a, b));
    if (thread && await base44.asServiceRole.entities.DirectMessage.count({ conversation_id: thread.id, sender_user_id: b })) return true;
  }
  const [outgoing, incoming] = await Promise.all([
    base44.asServiceRole.entities.Follow.filter({ follower_user_id: a, target_user_id: b }, '-created_date', 1).then(rows),
    base44.asServiceRole.entities.Follow.filter({ follower_user_id: b, target_user_id: a }, '-created_date', 1).then(rows),
  ]);
  return outgoing.length > 0 || incoming.length > 0;
}

export async function findConversationForPair(base44: any, pairKey: string) {
  const found = rows(await base44.asServiceRole.entities.Conversation.filter({ pair_key: pairKey }, '-last_message_at', 1));
  return found[0] || null;
}

/**
 * One email per unread conversation, never one per message: a retry, or a burst
 * of messages in a thread the recipient has not opened, cannot re-alert them.
 * It runs after the send response, and a mail problem must never fail a send.
 */
export async function emailMessageAlert(base44: any, options: {
  recipientUserId: string;
  senderName: string;
  preview: string;
  conversationId: string;
}): Promise<void> {
  try {
    const account = await base44.asServiceRole.entities.User.get(options.recipientUserId).catch(() => null);
    const email = String(account?.email || '').trim();
    if (!email) {
      console.log('message alert: recipient has no email on file');
      return;
    }
    const inboxUrl = options.conversationId
      ? `${MESSAGES_URL}?thread=${encodeURIComponent(options.conversationId)}`
      : MESSAGES_URL;
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      template_name: 'NewDirectMessage',
      variables: {
        app_name: 'BaddieLink',
        recipient_name: String(account?.full_name || 'Baddie'),
        sender_name: options.senderName,
        message_preview: options.preview,
        inbox_url: inboxUrl,
      },
    });
  } catch (error: any) {
    console.log('message alert failed:', error?.message || String(error));
  }
}