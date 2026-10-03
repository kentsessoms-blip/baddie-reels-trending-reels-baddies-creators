import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import {
  readWalletEnv, getWalletAccessToken, verifyIssuerAccess,
  ensureGenericClass, ensureGenericObject, signSaveUrl,
  buildGenericClass, buildTestGenericObject,
  testObjectSuffix, testClassSuffix, TEST_QR_TARGET,
  safeGoogleError
} from '../../shared/googleWallet.ts';

// Admin-only Google Wallet setup + TEST pass issuance.
// Member-facing issuance is a separate function and stays gated off here.
// Secrets are read and used only inside this backend function; no key material is returned.

const CONFIG_KEY = 'wallet';
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ALLOWED_KEYS: Record<string, string[]> = {
  status: ['action'],
  verify: ['action'],
  set_testers: ['action', 'tester_emails'],
  set_issuer_mode: ['action', 'issuer_mode'],
  set_production_issuance: ['action', 'enabled'],
  issue_test: ['action', 'tester_email']
};

const DEMO_NOTE = 'Google Wallet issuer accounts start in demo mode: a pass can only be saved by an Admin or Developer of the issuer account, or by a Google account added as a test account in the Google Pay & Wallet console.';
const PUBLISHING_NOTE = 'Publishing access, which allows any Google Wallet user to save a pass, must be requested in the Google Wallet API dashboard.';
const CAPABILITY_NOTE = 'This is a saved generic pass in Google Wallet. It is not phone-to-phone NFC and does not use Smart Tap: the pass QR simply opens a web page.';

export default async function(req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  let user;
  try { user = await base44.auth.me(); }
  catch { return Response.json({ error: 'Authentication required.' }, { status: 401 }); }
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Administrator access required.' }, { status: 403 });

  try {
    const payload = await req.json().catch(() => ({}));
    const action = String(payload.action || '');
    const allowed = ALLOWED_KEYS[action];
    if (!allowed || Object.keys(payload).some((key) => !allowed.includes(key))) {
      return Response.json({ error: 'Unsupported action.' }, { status: 400 });
    }

    const env = readWalletEnv((name) => secrets.get(name));
    const { items } = await base44.entities.WalletConfig.filter({ config_key: CONFIG_KEY }, { limit: 1 });
    let record = items[0];
    if (!record) {
      record = await base44.entities.WalletConfig.create({ config_key: CONFIG_KEY, updated_by: user.id });
    }

    if (action === 'status' || action === 'verify' || action === 'issue_test') {
      // Reported without any credential values.
      const credentials = {
        service_account_secret_present: !!env.sa,
        service_account_email: env.clientEmail,
        issuer_id_present: !!env.issuerId,
        class_id_present: !!env.classSuffix,
        origins_present: env.origins.length > 0,
        allowed_origins: env.origins
      };

      if (action === 'status') {
        return Response.json({
          provider: 'google',
          pass_type: 'generic_pass',
          configured: env.configured,
          missing: env.missing,
          credentials,
          issuer_mode: record.google_issuer_mode || 'unset',
          testers: record.google_testers || [],
          verified_at: record.google_verified_at || null,
          verification_detail: record.google_verification_detail || null,
          production_issuance_enabled: !!record.google_production_issuance_enabled,
          last_test_issued_at: record.google_test_last_issued_at || null,
          last_test_object_id: record.google_test_last_object_id || null,
          capability_note: CAPABILITY_NOTE,
          demo_note: DEMO_NOTE,
          publishing_note: PUBLISHING_NOTE,
          test_qr_target: TEST_QR_TARGET
        });
      }

      if (action === 'set_testers') {
        const raw: string[] = Array.isArray(payload.tester_emails) ? payload.tester_emails : [];
        if (raw.length > 10) return Response.json({ error: 'Up to 10 tester accounts are supported.' }, { status: 400 });
        const cleaned = [...new Set(raw.map((e) => String(e).trim().toLowerCase()).filter(Boolean))];
        const invalid = cleaned.filter((e) => !EMAIL_RE.test(e));
        if (invalid.length) return Response.json({ error: 'One or more tester emails are not valid addresses.' }, { status: 400 });
        const updated = await base44.entities.WalletConfig.update(record.id, { google_testers: cleaned, updated_by: user.id });
        return Response.json({ success: true, testers: updated.google_testers || cleaned });
      }

      if (action === 'set_issuer_mode') {
        const mode = String(payload.issuer_mode || '');
        if (!['unset', 'demo', 'production'].includes(mode)) return Response.json({ error: 'Unsupported issuer mode.' }, { status: 400 });
        await base44.entities.WalletConfig.update(record.id, { google_issuer_mode: mode, updated_by: user.id });
        return Response.json({ success: true, issuer_mode: mode });
      }

      if (action === 'set_production_issuance') {
        const enabled = payload.enabled === true;
        if (enabled && !record.google_verified_at) {
          return Response.json({ error: 'Run a successful live verification before enabling member issuance.', code: 'not_verified' }, { status: 409 });
        }
        await base44.entities.WalletConfig.update(record.id, { google_production_issuance_enabled: enabled, updated_by: user.id });
        return Response.json({ success: true, production_issuance_enabled: enabled });
      }

      // verify + issue_test both need real credentials; report precisely what is missing.
      if (!env.configured || !env.sa || !env.issuerId) {
        return Response.json({ error: 'Google Wallet credentials are incomplete.', missing: env.missing, configured: false }, { status: 503 });
      }

      let accessToken: string;
      try {
        accessToken = await getWalletAccessToken(env.sa);
      } catch (error) {
        const detail = `Access token request failed. ${String(error?.message || '').slice(0, 160)}`;
        await base44.entities.WalletConfig.update(record.id, { google_verified_at: null, google_verification_detail: detail, updated_by: user.id });
        return Response.json({ success: false, verified: false, detail, configured: true }, { status: 502 });
      }

      const issuer = await verifyIssuerAccess(accessToken, env.issuerId);

      if (action === 'verify') {
        const detail = issuer.ok
          ? `Issuer ${env.issuerId} reachable${issuer.name ? ` (${issuer.name})` : ''}.`
          : `Issuer check failed. ${issuer.detail}`;
        await base44.entities.WalletConfig.update(record.id, {
          google_verified_at: issuer.ok ? new Date().toISOString() : null,
          google_verification_detail: detail,
          updated_by: user.id
        });
        return Response.json({ success: issuer.ok, verified: issuer.ok, detail, issuer_mode: record.google_issuer_mode || 'unset' });
      }

      // issue_test
      if (!issuer.ok) {
        return Response.json({ error: 'Issuer authorization check failed.', detail: issuer.detail, verified: false }, { status: 502 });
      }
      if (!record.google_verified_at) {
        return Response.json({ error: 'Run a successful live verification before creating a TEST pass.', code: 'not_verified' }, { status: 409 });
      }
      const tester = String(payload.tester_email || '').trim().toLowerCase();
      const testers: string[] = record.google_testers || [];
      if (!EMAIL_RE.test(tester) || !testers.includes(tester)) {
        return Response.json({ error: 'Add this Google account as an explicit tester first.', code: 'tester_not_allowed' }, { status: 403 });
      }

      const testClassId = `${env.issuerId}.${testClassSuffix(env.classSuffix)}`;
      const testObjectId = `${env.issuerId}.${testObjectSuffix(tester)}`;
      const classPayload = buildGenericClass(testClassId, {
        title: 'BADDIE.CARDS — TEST',
        subtitle: 'Admin-issued test pass'
      });
      const testerLabel = `Android tester ${tester.replace(/^(.).*@/, '$1***@')}`;
      const objectPayload = buildTestGenericObject({ fullObjectId: testObjectId, fullClassId: testClassId, testerLabel });

      try {
        await ensureGenericClass(accessToken, testClassId, classPayload);
        await ensureGenericObject(accessToken, testObjectId, objectPayload);
      } catch (error) {
        console.error('Google Wallet TEST pass upsert failed:', String(error?.message || '').slice(0, 200));
        return Response.json({ error: 'Google rejected the test class or object.', detail: String(error?.message || '').slice(0, 200) }, { status: 502 });
      }

      let saveUrl: string;
      try {
        saveUrl = await signSaveUrl(env.sa, env.origins, [objectPayload]);
      } catch (error) {
        console.error('Google Wallet TEST pass signing failed:', String(error?.message || '').slice(0, 120));
        return Response.json({ error: 'Test pass signing failed on the server.' }, { status: 500 });
      }

      await base44.entities.WalletConfig.update(record.id, {
        google_test_last_issued_at: new Date().toISOString(),
        google_test_last_object_id: testObjectId,
        updated_by: user.id
      });

      return Response.json({
        success: true,
        provider: 'google',
        object_id: testObjectId,
        class_id: testClassId,
        tester_email: tester,
        save_url: saveUrl,
        test_qr_target: TEST_QR_TARGET,
        issuer_mode: record.google_issuer_mode || 'unset',
        demo_note: DEMO_NOTE,
        publishing_note: PUBLISHING_NOTE,
        capability_note: CAPABILITY_NOTE,
        production_issuance_enabled: !!record.google_production_issuance_enabled
      });
    }

    return Response.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (error) {
    console.error('adminGoogleWalletSetup failed:', String(error?.message || '').slice(0, 200));
    return Response.json({ error: safeGoogleError(500, { error: { message: 'Admin Google Wallet operation failed.' } }) }, { status: 500 });
  }
}