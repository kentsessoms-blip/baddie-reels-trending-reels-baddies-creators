import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { extractP12, loadWwdrCert, verifyAppleChain } from '../../shared/appleWalletCertificates.ts';
import { identifyAppleWwdr } from '../../shared/identifyAppleWwdr.ts';

export default async function(req: Request): Promise<Response> {
  let user;
  try {
    user = await createClientFromRequest(req).auth.me();
  } catch {
    return Response.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Administrator access required.' }, { status: 403 });
  let stage = 'PFX parsing, password, or certificate/private-key match';
  try {
    const part1 = secrets.get('APPLE_WALLET_PFX_PART_1');
    const part2 = secrets.get('APPLE_WALLET_PFX_PART_2');
    const password = secrets.get('APPLE_PASS_CERT_PASSWORD');
    const wwdrBase64 = secrets.get('APPLE_WWDR_CERT_BASE64');
    if (!part1 || !part2 || password == null || !wwdrBase64) {
      return Response.json({ error: 'Certificate health check could not complete with the configured credentials.' }, { status: 400 });
    }
    const { cert } = extractP12(part1 + part2, password);
    const payload = await req.json();
    if (payload?.action === 'identifyWwdr') {
      stage = 'Unable to verify a unique matching intermediate from Apple’s official certificate authority';
      return Response.json(await identifyAppleWwdr(cert));
    }
    stage = 'WWDR certificate parsing';
    const wwdr = loadWwdrCert(wwdrBase64);
    stage = 'WWDR chain verification against Apple trust roots';
    await verifyAppleChain(cert, wwdr);
    return Response.json({ success: true });
  } catch (error) {
    const causes = {
      certificate_validity: 'Pass-signing or WWDR certificate is expired or not yet valid',
      intermediate_issuer_mismatch: 'WWDR intermediate does not match the pass-signing certificate issuer',
      certificate_signature: 'Pass-signing certificate signature verification failed',
      unsupported_trust_root: 'WWDR issuer has no supported configured Apple trust root',
      trust_root_download: 'Official Apple trust root could not be downloaded',
      trust_root_integrity: 'Official Apple trust root failed pinned integrity verification',
      trust_root_parsing: 'Matching Apple trust root could not be parsed',
      trust_root_issuer_mismatch: 'Matching Apple trust root does not match the WWDR issuer',
      trust_root_validity: 'Matching Apple trust root is expired or not yet valid',
      intermediate_signature: 'WWDR signature verification against the matching Apple root failed',
      chain_constraints: 'Certificate chain constraints or verifier validation failed'
    };
    const cause = causes[error?.walletChainCode] || stage;
    return Response.json({ success: false, error: `Certificate health check failed: ${cause}.` }, { status: 400 });
  }
}