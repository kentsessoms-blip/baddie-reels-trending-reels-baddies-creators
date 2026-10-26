// Emails the review team when a BaddieVibe is held for a human decision, so a
// pending submission never sits unnoticed in the queue.
//
// This runs inside the member's own submission flow, so it must never break it:
// a queue that could not be announced is still a queue, and a notification
// problem is not a submission error. Failures are logged here and swallowed.
export const REVIEW_QUEUE_URL = 'https://baddie.id/admin/moderation';

export async function notifyAdminsOfPendingVibe(base44: any, reel: any, reason: string): Promise<void> {
  try {
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const recipients = Array.from(new Set((admins || [])
      .filter((admin: any) => admin?.email)
      .map((admin: any) => String(admin.email).trim())));
    if (!recipients.length) {
      console.log('vibe review notify: no admin recipients');
      return;
    }

    // The creator name is read from the profile rather than taken from anything
    // the member typed into the vibe itself.
    const profiles = reel?.profile_id
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: reel.profile_id })
      : [];
    const profile = profiles[0];

    const variables = {
      app_name: 'BaddieLink',
      vibe_title: String(reel?.label || 'Untitled vibe'),
      creator: String(profile?.display_name || profile?.username || 'A BaddieLink member'),
      reason: String(reason || 'The automated first pass could not clear it.').slice(0, 300),
      queue_url: REVIEW_QUEUE_URL,
    };

    const results = await Promise.allSettled(recipients.map((to) =>
      base44.asServiceRole.integrations.Core.SendEmail({
        to,
        template_name: 'VibeReviewPending',
        variables,
      })
    ));
    const failed = results.filter((result) => result.status === 'rejected').length;
    console.log(`vibe review notify: ${recipients.length - failed}/${recipients.length} admin alerts sent`);
  } catch (error: any) {
    console.log('vibe review notify failed:', error?.message || String(error));
  }
}