// One rule for blocking, shared by messages, follows and the feeds. A block works
// both ways: whichever of the two pressed it, neither reaches the other.

const BLOCK_LIMIT = 1000;

export async function isBlockedBetween(base44: any, a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const count = await base44.asServiceRole.entities.UserBlock.count({
    $or: [
      { blocker_user_id: a, blocked_user_id: b },
      { blocker_user_id: b, blocked_user_id: a },
    ],
  });
  return Number(count || 0) > 0;
}

export async function hasBlocked(base44: any, blocker: string, blocked: string): Promise<boolean> {
  if (!blocker || !blocked) return false;
  return Number(await base44.asServiceRole.entities.UserBlock.count({ blocker_user_id: blocker, blocked_user_id: blocked }) || 0) > 0;
}

/** Everyone this viewer should neither see nor be seen by. Empty for a guest. */
export async function blockedUserIds(base44: any, userId: string | null | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const [outgoing, incoming] = await Promise.all([
    base44.asServiceRole.entities.UserBlock.filter({ blocker_user_id: userId }, '-created_date', BLOCK_LIMIT),
    base44.asServiceRole.entities.UserBlock.filter({ blocked_user_id: userId }, '-created_date', BLOCK_LIMIT),
  ]);
  return new Set([
    ...(outgoing || []).map((row: any) => String(row.blocked_user_id)),
    ...(incoming || []).map((row: any) => String(row.blocker_user_id)),
  ]);
}

/** Blocking ends the follow in both directions, so nothing reopens by itself. */
export async function removeFollowsBetween(base44: any, a: string, b: string): Promise<void> {
  const rows = await base44.asServiceRole.entities.Follow.filter({
    $or: [
      { follower_user_id: a, target_user_id: b },
      { follower_user_id: b, target_user_id: a },
    ],
  }, '-created_date', 50);
  for (const row of rows || []) await base44.asServiceRole.entities.Follow.delete(row.id);
}