import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { extractP12, loadWwdrCert, verifyAppleChain } from '../../shared/appleWalletCertificates.ts';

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
    stage = 'WWDR certificate parsing';
    const wwdr = loadWwdrCert(wwdrBase64);
    stage = 'WWDR chain verification against Apple trust roots';
    await verifyAppleChain(cert, wwdr);
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: `Certificate health check failed: ${stage}.` }, { status: 400 });
  }
}