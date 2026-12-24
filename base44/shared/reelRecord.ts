// Creates a member's reel in two steps.
//
// The review, media and counter fields on BaddieLink can only be written by the
// server (field rules on the entity). The record itself is still created as the
// member, so created_by_id stays theirs, and the protected fields are then
// written with the service role. If that second write fails the half-made record
// is removed rather than left behind.
export async function createOwnedReel(base44: any, memberFields: any, protectedFields: any) {
  const created = await base44.entities.BaddieLink.create(memberFields);
  try {
    return await base44.asServiceRole.entities.BaddieLink.update(created.id, protectedFields);
  } catch (error) {
    await base44.asServiceRole.entities.BaddieLink.delete(created.id).catch(() => {});
    throw error;
  }
}