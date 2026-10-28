import { muxAccess, deleteAsset } from './muxVibe.ts';

// Only server-derived ownership predicates enter this helper. Keep parent
// records until their dependants are removed so a failed attempt is retryable.
async function removeBatch(db, queries) {
  for (let i = 0; i < queries.length; i += 4) {
    await Promise.all(queries.slice(i, i + 4).map(([name, query]) => db[name].deleteMany(query)));
  }
}
async function removeMedia(db, name, query, children) {
  for (;;) {
    const page = await db[name].filter(query, { limit: 25 });
    if (!page.items.length) return;
    const ids = page.items.map(row => row.id);
    const assets = [...new Set(page.items.map(row => row.mux_asset_id).filter(Boolean))];
    if (assets.length) {
      const config = muxAccess();
      if (!config.configured) throw new Error('Video deletion is unavailable. Please try again later.');
      for (let i = 0; i < assets.length; i += 4) await Promise.all(assets.slice(i, i + 4).map(id => deleteAsset(config, id)));
    }
    await removeBatch(db, children.map(([entity, field]) => [entity, { [field]: { $in: ids } }]));
    await db[name].deleteMany({ id: { $in: ids } });
  }
}

export async function deleteMemberData(db, userId) {
  const owner = { created_by_id: userId };
  await db.BaddieProfile.updateMany(owner, { $set: { visibility: 'paused' } });
  await removeMedia(db, 'BaddieLink', owner, [['VibeEngagement', 'vibe_id'], ['VibeAudience', 'vibe_id'], ['VibeRelation', 'vibe_id'], ['VibeNotification', 'vibe_id'], ['ShortViewEvent', 'short_id'], ['LinkClick', 'link_id']]);
  await removeMedia(db, 'BaddieShort', { creator_user_id: userId }, [['ShortComment', 'short_id'], ['ShortEngagement', 'short_id'], ['ShortViewEvent', 'short_id'], ['ShortReport', 'short_id']]);
  // Remove both sides of a private thread; snapshots must not keep the member's identity.
  for (;;) {
    const page = await db.Conversation.filter({ participant_ids: userId }, { limit: 50 });
    if (!page.items.length) break;
    const ids = page.items.map(row => row.id);
    await removeBatch(db, [['DirectMessage', { conversation_id: { $in: ids } }], ['VibeNotification', { conversation_id: { $in: ids } }]]);
    await db.Conversation.deleteMany({ id: { $in: ids } });
  }
  for (;;) {
    const page = await db.BaddieProfile.filter(owner, { limit: 25 });
    if (!page.items.length) break;
    const ids = page.items.map(row => row.id);
    const profiles = { profile_id: { $in: ids } };
    await removeMedia(db, 'BaddieLink', profiles, [['VibeEngagement', 'vibe_id'], ['VibeAudience', 'vibe_id'], ['VibeRelation', 'vibe_id'], ['VibeNotification', 'vibe_id']]);
    await removeBatch(db, ['Follow', 'ContactLead', 'ProfileVisit', 'LinkClick', 'ProfileAccessAttempt', 'ShowcaseProfile', 'ShowcaseTrendingSnapshot', 'Testimonial', 'CardDesign', 'PersonalAIConfig', 'WalletPass', 'AiConversation', 'AudienceConnection', 'CompetitionEntry'].map(name => [name, profiles]));
    await db.NfcCard.updateMany({ assigned_profile_id: { $in: ids } }, { $set: { status: 'disabled', assigned_profile_id: '', assigned_username: '', owner_id: '' } });
    await db.BaddieProfile.deleteMany({ id: { $in: ids } });
  }
  const byUser = { user_id: userId };
  await removeBatch(db, ['AiConversation', 'AiMemberState', 'AiUsageEvent', 'AudienceConnection', 'JosylnConversation', 'JosylnMessage', 'JosylnEvent', 'JosylnUsage', 'MemberIdentity', 'PersonalAIConfig', 'PremiumTrial', 'TrialClaim', 'ShortUsage', 'ShortsAdultAssurance', 'ShortsTester', 'SupportTicket', 'VerificationRequest', 'VibeEngagement', 'VoiceAllowance', 'WalletPass', 'CompetitionEntry', 'ShortEngagement'].map(name => [name, byUser]));
  await removeBatch(db, [
    ['Follow', { $or: [{ follower_user_id: userId }, { target_user_id: userId }] }],
    ['VibeNotification', { $or: [{ recipient_user_id: userId }, { actor_user_id: userId }] }],
    ['VibeRelation', { $or: [{ actor_user_id: userId }, { target_user_id: userId }] }],
    ['DirectMessage', { $or: [{ sender_user_id: userId }, { recipient_user_id: userId }] }],
    ['UserBlock', { $or: [{ blocker_user_id: userId }, { blocked_user_id: userId }] }],
    ['VoiceSession', { $or: [{ host_user_id: userId }, { visitor_user_id: userId }] }],
    ['ShortViewEvent', { $or: [{ viewer_user_id: userId }, { short_creator_user_id: userId }] }],
    ['ShortComment', { $or: [{ author_user_id: userId }, { short_creator_user_id: userId }] }],
    ['CardDesign', { owner_id: userId }], ['Testimonial', { owner_id: userId }],
    ['ProfileVisit', { owner_id: userId }], ['LinkClick', { owner_id: userId }], ['ContactLead', { owner_id: userId }],
    ['VoteVerification', { voter_user_id: userId }], ['CompetitionBallot', { voter_user_id: userId }],
    ['CompetitionJudge', { judge_user_id: userId }], ['JudgeScore', { judge_user_id: userId }],
    ['CompetitionAppeal', { appellant_user_id: userId }],
  ]);
  await db.NfcCard.updateMany({ owner_id: userId }, { $set: { status: 'disabled', owner_id: '', assigned_profile_id: '', assigned_username: '' } });
  // Receipts, fulfillment, moderation/audit records are retained for financial,
  // safety and legal obligations. Storage objects/backups are platform-managed.
}