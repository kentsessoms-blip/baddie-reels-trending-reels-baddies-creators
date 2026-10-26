// The creator's alert for a new follower.
//
// Same shape as the message alert in base44/shared/directMessages.ts: one in-app
// Activity row plus one email, so a creator hears about a new follower even when
// they are not in the app. The Activity row is the record of the alert — it is
// written first and the email follows it — so a follow / unfollow / follow cycle,
// or a retry of the same follow, cannot stack unread alerts and cannot send the
// mail a second time for the same follower.

import { memberSnapshot } from './directMessages.ts';

// Deep links in an alert email must point at the live app, never a guessed host.
// It opens the creator's own follower list, which lists the new follower.
export const FOLLOWERS_URL = 'https://baddie.id/dashboard?tab=followers';

/** Service-role queries answer with an array or a page depending on the call. */
function rows(result: any): any[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  return [];
}

/**
 * Writes the in-app Activity row for a new follower and returns the alert, or
 * null when this member is already waiting unread as a follower — the same
 * rule the message alert uses, where an unread alert is never re-sent.
 */
export async function createFollowerAlert(base44: any, options: {
  followerUserId: string;
  recipientUserId: string;
}): Promise<{ recipientUserId: string; follower: any } | null> {
  const followerUserId = String(options?.followerUserId || '');
  const recipientUserId = String(options?.recipientUserId || '');
  // Nobody follows themselves, and an alert with no recipient is no alert.
  if (!followerUserId || !recipientUserId || followerUserId === recipientUserId) return null;

  const waiting = rows(await base44.asServiceRole.entities.VibeNotification.filter(
    { recipient_user_id: recipientUserId, actor_user_id: followerUserId, type: 'follow' },
    '-created_date',
    5,
  ));
  if (waiting.some((row: any) => !row.read_at)) return null;

  const follower = await memberSnapshot(base44, followerUserId);
  await base44.asServiceRole.entities.VibeNotification.create({
    recipient_user_id: recipientUserId,
    actor_user_id: followerUserId,
    actor_name: follower.display_name,
    actor_username: follower.username,
    actor_photo_url: follower.photo_url,
    type: 'follow',
  });
  return { recipientUserId, follower };
}

/**
 * One email per new follower. It runs after the follow response, and a mail
 * problem must never fail the follow that caused it.
 */
export async function emailFollowerAlert(base44: any, recipientUserId: string, followerName: string): Promise<void> {
  try {
    const account = await base44.asServiceRole.entities.User.get(recipientUserId).catch(() => null);
    const email = String(account?.email || '').trim();
    if (!email) {
      console.log('follower alert: recipient has no email on file');
      return;
    }
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      template_name: 'NewFollower',
      category: 'transactional',
      variables: {
        app_name: 'BaddieLink',
        recipient_name: String(account?.full_name || 'Baddie'),
        follower_name: String(followerName || 'A Baddie'),
        followers_url: FOLLOWERS_URL,
      },
    });
  } catch (error: any) {
    console.log('follower alert failed:', error?.message || String(error));
  }
}