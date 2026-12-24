import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { extractP12 } from '../../shared/appleWalletCertificates.ts';
import { buildAppleWalletPass, readAppleWalletCredentials } from '../../shared/appleWalletPass.ts';
import {
  sanitizeUsername, canonicalProfileUrl, checkEntitlement,
  checkProfileShareable, checkProfileData, profileVersionHash,
  checkRateLimit, auditEntry
} from '../../shared/walletUtils.ts';

// The pass link a member taps is short-lived and single-purpose: it carries the
// signed pass straight to the phone, which is what makes Wallet open it.
const TOKEN_TTL_MS = 15 * 60 * 1000;

// GET /functions/createAppleWalletPass?token=… — the phone opens this link and
// Wallet takes over. The random token saved on the member's pass record is the
// only credential, it expires, and only the pass bytes are returned.
async function servePass(base44: any, token: string): Promise<Response> {
  if (!/^[A-Za-z0-9-]{20,64}$/.test(token)) return Response.json({ error: "Not found" }, { status: 404 });
  const rows = await base44.asServiceRole.entities.WalletPass.filter({ download_token: token, provider: "apple" });
  const pass = rows[0];
  if (!pass) return Response.json({ error: "Not found" }, { status: 404 });

  const expiresAt = pass.download_token_expires_at ? new Date(pass.download_token_expires_at).getTime() : 0;
  if (!expiresAt || expiresAt < Date.now()) {
    return Response.json({ error: "This pass link has expired. Open your dashboard to get a fresh one." }, { status: 410 });
  }

  const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ id: pass.profile_id });
  const profile = profiles[0];
  if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

  const entitlement = checkEntitlement(profile);
  if (!entitlement.entitled) return Response.json({ error: entitlement.reason, code: "not_entitled" }, { status: 403 });
  const shareable = checkProfileShareable(profile);
  if (!shareable.shareable) return Response.json({ error: shareable.reason, code: "profile_not_shareable" }, { status: 403 });
  const dataCheck = checkProfileData(profile);
  if (!dataCheck.valid) return Response.json({ error: dataCheck.reason, code: "invalid_profile" }, { status: 400 });

  const creds = readAppleWalletCredentials();
  if (creds.missing.length) {
    return Response.json({ setup_required: true, provider: "apple", missing_secrets: creds.missing }, { status: 503 });
  }

  const username = sanitizeUsername(profile.username)!;
  const pkpassBytes = await buildAppleWalletPass({
    profile, username, plan: entitlement.plan, serialNumber: pass.provider_object_id, creds
  });

  return new Response(pkpassBytes, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Content-Disposition": 'attachment; filename="baddie-card.pkpass"',
      "Cache-Control": "no-store"
    }
  });
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (token) return await servePass(base44, token);

    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    const entitlement = checkEntitlement(profile);
    if (!entitlement.entitled) return Response.json({ error: entitlement.reason, code: "not_entitled" }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    if (payload.validation_only === true) {
      if (user.role !== "admin") return Response.json({ error: "Administrator access required." }, { status: 403 });
      try {
        const part1 = secrets.get("APPLE_WALLET_PFX_PART_1");
        const part2 = secrets.get("APPLE_WALLET_PFX_PART_2");
        const password = secrets.get("APPLE_PASS_CERT_PASSWORD");
        if (!part1 || !part2 || password == null) {
          return Response.json({ error: "PFX validation failed: required credentials are not configured." }, { status: 503 });
        }
        extractP12(part1 + part2, password);
        return Response.json({ success: true });
      } catch {
        return Response.json({ error: "PFX validation failed: the configured PFX could not be parsed with its password, or no matching certificate and private key were found." }, { status: 400 });
      }
    }

    const shareable = checkProfileShareable(profile);
    if (!shareable.shareable) return Response.json({ error: shareable.reason, code: "profile_not_shareable" }, { status: 403 });

    const dataCheck = checkProfileData(profile);
    if (!dataCheck.valid) return Response.json({ error: dataCheck.reason, code: "invalid_profile" }, { status: 400 });

    const username = sanitizeUsername(profile.username)!;
    const canonicalUrl = canonicalProfileUrl(username);

    const existing = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id, provider: "apple" });
    const existingPass = existing[0];
    const now = Date.now();
    const rl = checkRateLimit(existingPass, now);
    if (!rl.allowed) return Response.json({ error: rl.reason, code: "rate_limited" }, { status: 429 });

    const creds = readAppleWalletCredentials();
    if (creds.missing.length) {
      return Response.json({ setup_required: true, provider: "apple", missing_secrets: creds.missing }, { status: 503 });
    }

    const serialNumber = `baddie-${user.id}-${profile.id}`;
    // Build once here so a broken certificate is reported before the member is
    // sent to a download link that cannot serve a pass.
    await buildAppleWalletPass({ profile, username, plan: entitlement.plan, serialNumber, creds });

    const downloadToken = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const passData: any = {
      organization_id: secrets.get("BASE44_APP_ID") || "baddie-cards",
      user_id: user.id,
      profile_id: profile.id,
      provider: "apple",
      pass_type_identifier: creds.passTypeId,
      provider_object_id: serialNumber,
      status: "active",
      canonical_profile_url: canonicalUrl,
      profile_version: profileVersionHash(profile),
      download_token: downloadToken,
      download_token_expires_at: new Date(now + TOKEN_TTL_MS).toISOString(),
      generated_at: existingPass?.generated_at || nowIso,
      updated_at: nowIso,
      last_error: "",
      audit: [...(existingPass?.audit || []), auditEntry(existingPass ? "refreshed" : "created", "Apple Wallet pass generated")]
    };

    if (existingPass) {
      await base44.entities.WalletPass.update(existingPass.id, passData);
    } else {
      await base44.entities.WalletPass.create(passData);
    }

    return Response.json({
      download_path: `/functions/createAppleWalletPass?token=${encodeURIComponent(downloadToken)}`,
      filename: "baddie-card.pkpass",
      expires_in_seconds: Math.round(TOKEN_TTL_MS / 1000),
      provider: "apple"
    });
  } catch (error) {
    console.error("Apple Wallet pass creation failed:", (error as any)?.message || error);
    return Response.json({ error: "Unable to create Apple Wallet pass", code: "server_error" }, { status: 500 });
  }
}