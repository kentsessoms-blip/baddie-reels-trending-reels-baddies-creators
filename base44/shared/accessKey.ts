// Loads (or lazily creates) the active signing secret for profile access grants.
// Deactivating every key in ProfileAccessKey revokes all outstanding grants:
// the next call creates a fresh key, so old signatures no longer verify.
export async function getGrantSecret(base44: any): Promise<string> {
  const found = await base44.asServiceRole.entities.ProfileAccessKey.filter({ purpose: "profile_grant", active: true }, "created_date", 1);
  if (found[0]?.secret) return found[0].secret;
  const secret = crypto.randomUUID() + crypto.randomUUID();
  const created = await base44.asServiceRole.entities.ProfileAccessKey.create({ purpose: "profile_grant", secret, active: true });
  return created.secret || secret;
}