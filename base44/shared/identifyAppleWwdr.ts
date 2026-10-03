import forge from 'npm:node-forge@1.3.1';

export async function identifyAppleWwdr(cert) {
  // Fixed catalog from Apple's official certificate authority, never caller URLs.
  const candidates = [
    ['Worldwide Developer Relations - G2', 'AppleWWDRCAG2.cer'],
    ['Worldwide Developer Relations - G3', 'AppleWWDRCAG3.cer'],
    ['Worldwide Developer Relations - G4', 'AppleWWDRCAG4.cer'],
    ['Worldwide Developer Relations - G5', 'AppleWWDRCAG5.cer'],
    ['Worldwide Developer Relations - G6', 'AppleWWDRCAG6.cer'],
    ['Apple WWDR MP CA 1 - G1', 'AppleWWDRMPCA1G1.cer']
  ];
  const matches = await Promise.all(candidates.map(async ([name, filename]) => {
    const url = `https://www.apple.com/certificateauthority/${filename}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Official certificate download failed');
    const bytes = new Uint8Array(await response.arrayBuffer());
    const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
    let intermediate;
    try {
      intermediate = forge.pki.certificateFromAsn1(forge.asn1.fromDer(binary));
    } catch {
      // This RSA pipeline cannot parse unrelated EC intermediates.
      return null;
    }
    if (!cert.isIssuer(intermediate)) return null;
    if (!intermediate.verify(cert)) throw new Error('Issuer signature mismatch');
    return { name, url };
  }));
  const verified = matches.filter(Boolean);
  if (verified.length !== 1) throw new Error('Unique official issuer not verified');
  return verified[0];
}