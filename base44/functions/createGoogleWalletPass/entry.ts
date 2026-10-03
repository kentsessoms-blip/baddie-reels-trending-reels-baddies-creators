import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import {
  sanitizeUsername, canonicalProfileUrl, checkEntitlement,
  checkProfileShareable, checkProfileData, profileVersionHash,
  checkRateLimit, auditEntry, planLabel
} from '../../shared/walletUtils.ts';
import {
  readWalletEnv, getWalletAccessToken, ensureGenericClass, ensureGenericObject,
  signSaveUrl, buildGenericClass, buildMemberGenericObject,
  memberObjectSuffix, memberClassImage
} from '../../shared/googleWallet.ts';

// Member-facing Google Wallet issuance. Deliberately switched OFF by default: it requires an
// explicit admin rollout approval recorded in WalletConfig, on top of the plan entitlement.
// A paid plan or a Premium trial never overrides that gate.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    const entitlement = checkEntitlement(profile);
    if (!entitlement.entitled) return Response.json({ error: entitlement.reason, code: "not_entitled" }, { status: 403 });

    const shareable = checkProfileShareable(profile);
    if (!shareable.shareable) return Response.json({ error: shareable.reason, code: "profile_not_shareable" }, { status: 403 });

    const dataCheck = checkProfileData(profile);
    if (!dataCheck.valid) return Response.json({ error: dataCheck.reason, code: "invalid_profile" }, { status: 400 });

    // Rollout gate — server-side, admin-controlled.
    const { items: configs } = await base44.entities.WalletConfig.filter({ config_key: "wallet" }, { limit: 1 });
    const config = configs[0];
    if (!config?.google_production_issuance_enabled || !config?.google_verified_at) {
      return Response.json({
        setup_required: true,
        provider: "google",
        member_issuance_disabled: true,
        reason: "Google Wallet member passes are still disabled pending verified Android tests and an explicit admin rollout."
      }, { status: 503 });
    }

    const env = readWalletEnv((name) => secrets.get(name));
    if (!env.configured || !env.sa || !env.issuerId || !env.classSuffix) {
      return Response.json({ setup_required: true, provider: "google", missing: env.missing }, { status: 503 });
    }

    const username = sanitizeUsername(profile.username)!;
    const canonicalUrl = canonicalProfileUrl(username);

    const existing = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id, provider: "google" });
    const existingPass = existing[0];
    const now = Date.now();
    const rl = checkRateLimit(existingPass, now);
    if (!rl.allowed) return Response.json({ error: rl.reason, code: "rate_limited" }, { status: 429 });

    const fullClassId = `${env.issuerId}.${env.classSuffix}`;
    const fullObjectId = `${env.issuerId}.${memberObjectSuffix(user.id, profile.id)}`;

    const classPayload = buildGenericClass(fullClassId, {
      title: "BADDIE.CARDS",
      subtitle: "Your digital baddie card",
      imageUri: memberClassImage(),
      linkUri: "https://baddie.cards"
    });

    const objectPayload = buildMemberGenericObject({
      fullObjectId,
      fullClassId,
      username,
      displayName: profile.display_name,
      planLabel: planLabel(entitlement.plan!),
      canonicalUrl,
      photoUrl: profile.photo_url || undefined
    });

    const accessToken = await getWalletAccessToken(env.sa);
    await ensureGenericClass(accessToken, fullClassId, classPayload);
    await ensureGenericObject(accessToken, fullObjectId, objectPayload);
    const saveUrl = await signSaveUrl(env.sa, env.origins, [objectPayload]);

    const nowIso = new Date().toISOString();
    const version = profileVersionHash(profile);
    const passData: any = {
      organization_id: secrets.get("BASE44_APP_ID") || "baddie-cards",
      user_id: user.id,
      profile_id: profile.id,
      provider: "google",
      provider_class_id: fullClassId,
      provider_object_id: fullObjectId,
      status: "active",
      canonical_profile_url: canonicalUrl,
      profile_version: version,
      generated_at: existingPass?.generated_at || nowIso,
      updated_at: nowIso,
      last_error: "",
      audit: [...(existingPass?.audit || []), auditEntry(existingPass ? "refreshed" : "created", "Google Wallet pass generated")]
    };

    if (existingPass) {
      await base44.entities.WalletPass.update(existingPass.id, passData);
    } else {
      await base44.entities.WalletPass.create(passData);
    }

    return Response.json({ save_url: saveUrl, provider: "google" });
  } catch (error) {
    console.error("Google Wallet pass creation failed", { message: String(error?.message || "").slice(0, 200) });
    return Response.json({ error: "Unable to create Google Wallet pass", code: "server_error" }, { status: 500 });
  }
}