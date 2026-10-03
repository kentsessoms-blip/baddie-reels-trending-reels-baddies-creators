import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import JSZip from 'npm:jszip@3.10.1';
import { extractP12, loadWwdrCert, verifyAppleChain } from '../../shared/appleWalletCertificates.ts';
import { sha1Hex, signManifest } from '../../shared/appleWalletSigning.ts';

const TEST_KEY = 'baddielink-apple-test-v1';
const result = (record: any) => ({
  success: true, signing_succeeded: record.signing_succeeded,
  label: record.label, filename: record.filename, file_uri: record.file_uri,
  generated_at: record.generated_at, download_expires_in_seconds: 300,
  production_issuance_enabled: false
});

export default async function(req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  let user;
  try { user = await base44.auth.me(); }
  catch { return Response.json({ error: 'Authentication required.' }, { status: 401 }); }
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Administrator access required.' }, { status: 403 });
  let stage = 'input';
  try {
    const payload = await req.json();
    if (!['generate', 'status'].includes(payload.action) || Object.keys(payload).some(key => key !== 'action')) {
      return Response.json({ error: 'Only a fixed dummy test is supported.' }, { status: 400 });
    }
    const { items } = await base44.entities.AdminWalletTest.filter({ test_key: TEST_KEY }, { limit: 1 });
    if (items[0]) return Response.json(result(items[0]));
    if (payload.action === 'status') return Response.json({ ready: false, production_issuance_enabled: false });
    stage = 'certificate_validation';
    const part1 = secrets.get('APPLE_WALLET_PFX_PART_1');
    const part2 = secrets.get('APPLE_WALLET_PFX_PART_2');
    const password = secrets.get('APPLE_PASS_CERT_PASSWORD');
    const passTypeId = secrets.get('APPLE_PASS_TYPE_ID')?.trim();
    const teamId = secrets.get('APPLE_TEAM_ID')?.trim();
    const wwdrInput = secrets.get('APPLE_WWDR_CERT_BASE64');
    if (!part1 || !part2 || password == null || !passTypeId || !teamId || !wwdrInput) throw new Error();
    const { cert, key } = extractP12(part1 + part2, password);
    const wwdr = loadWwdrCert(wwdrInput);
    await verifyAppleChain(cert, wwdr);
    const certPassId = cert.subject.attributes.find((a: any) => a.type === '0.9.2342.19200300.100.1.1')?.value;
    if (certPassId !== passTypeId || cert.subject.getField('OU')?.value !== teamId) throw new Error();
    stage = 'archive_preparation';
    const pass = {
      formatVersion: 1, passTypeIdentifier: passTypeId, teamIdentifier: teamId,
      serialNumber: 'baddielink-isolated-test-v1',
      organizationName: 'BaddieLink TEST', description: 'BaddieLink TEST', logoText: 'BaddieLink TEST',
      backgroundColor: 'rgb(11,11,18)', foregroundColor: 'rgb(255,255,255)', labelColor: 'rgb(246,166,208)',
      sharingProhibited: true,
      generic: {
        primaryFields: [{ key: 'name', label: 'DUMMY PROFILE', value: 'Test Creator' }],
        secondaryFields: [{ key: 'handle', label: 'TEST HANDLE', value: '@test-dummy' }],
        auxiliaryFields: [{ key: 'purpose', label: 'NOT A MEMBER PASS', value: 'Admin signing test only' }],
        backFields: [{ key: 'notice', label: 'BaddieLink TEST', value: 'Dummy data only. No membership, entitlement, or real profile is linked to this pass.' }]
      },
      barcodes: [{ format: 'PKBarcodeFormatQR', message: 'BADDIELINK-TEST-NOT-A-MEMBER-PASS', messageEncoding: 'iso-8859-1' }]
    };
    // Fixed 58x58 dummy PNG icon; no real profile artwork or external image dependency.
    stage = 'dummy_icon';
    const icon = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAADoAAAA6CAYAAADhu0ooAAAAfElEQVR4nO3VsQ2AMBAEQefO6D+mHqohhRYQeoR9nmDT00/0rfftWqH29wGgoKCgoImBpgWaFmhar6HnfnwaKCgoKOgTaNVh1fugoKCgQ+x7L6CgoKBTQ6sOq94HBQUFHWLfewEFBQWdAjpboGmBpgWaFmhaoGmBprUM9AY7CD6p29yaVwAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
    const files = { 'pass.json': new TextEncoder().encode(JSON.stringify(pass)), 'icon.png': icon, 'icon@2x.png': icon, 'logo.png': icon };
    stage = 'manifest_hashing';
    const manifest = Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, sha1Hex(bytes)]));
    const manifestJson = JSON.stringify(manifest);
    stage = 'signing';
    const signature = signManifest(manifestJson, cert, key, wwdr);
    const zip = new JSZip();
    for (const [name, bytes] of Object.entries(files)) zip.file(name, bytes);
    zip.file('manifest.json', manifestJson);
    zip.file('signature', signature);
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
    stage = 'private_storage';
    const filename = 'baddielink-test.pkpass';
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: new File([bytes], filename, { type: 'application/vnd.apple.pkpass' }) });
    const record = await base44.entities.AdminWalletTest.create({ test_key: TEST_KEY, file_uri, filename, label: 'BaddieLink TEST', signing_succeeded: true, generated_at: new Date().toISOString() });
    return Response.json(result(record));
  } catch (error) {
    console.error('Admin wallet test stage:', stage, 'error type:', error?.name);
    const safeDetail = String(error?.message || '').match(/(?:[A-Za-z.]+ is not defined|[A-Za-z.]+ is not a function)/)?.[0] || error?.name || 'Error';
    return Response.json({ success: false, signing_succeeded: stage === 'private_storage', error: `Admin dummy pass test failed at ${stage} (${safeDetail}). No member pass was issued.`, production_issuance_enabled: false }, { status: 500 });
  }
}