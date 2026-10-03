import forge from 'npm:node-forge@1.3.1';

export function extractP12(p12Base64: string, password: string) {
  const der = forge.util.decode64(p12Base64);
  const asn1 = forge.asn1.fromDer(der);
  const p12 = forge.pkcs12.pkcs12FromAsn1(asn1, false, password);
  const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || [];
  const encryptedKeyBags = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || [];
  const plainKeyBags = p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [];
  const passKey = [...encryptedKeyBags, ...plainKeyBags].find((bag: any) => bag.key)?.key;
  const passCert = passKey && certBags.find((bag: any) =>
    bag.cert?.publicKey?.n && bag.cert?.publicKey?.e &&
    bag.cert.publicKey.n.equals(passKey.n) && bag.cert.publicKey.e.equals(passKey.e)
  )?.cert;
  if (!passCert || !passKey) throw new Error("Could not extract a matching certificate and private key from P12");
  return { cert: passCert, key: passKey };
}

export function loadWwdrCert(base64: string) {
  try {
    if (typeof base64 !== 'string' || base64.length > 65536) throw new Error();
    const decode = (value: string) => {
      const compact = value.replace(/\s/g, '');
      if (!compact || !/^[A-Za-z0-9+/]+={0,2}$/.test(compact) || compact.length % 4 === 1) throw new Error();
      const bytes = forge.util.decode64(compact);
      if (forge.util.encode64(bytes).replace(/=+$/, '') !== compact.replace(/=+$/, '')) throw new Error();
      return bytes;
    };
    const decoded = decode(base64);
    let der = decoded;
    if (decoded.trim().startsWith('-----BEGIN')) {
      const pem = decoded.trim();
      const match = /^-----BEGIN CERTIFICATE-----\s+([A-Za-z0-9+/=\s]+)\s+-----END CERTIFICATE-----$/.exec(pem);
      if (!match) throw new Error();
      der = decode(match[1]);
    }
    const certificate = forge.pki.certificateFromAsn1(forge.asn1.fromDer(der, {
      strict: true, parseAllBytes: true
    }));
    // Normalize both encodings to the same forge certificate used by PKCS#7.
    return forge.pki.certificateFromPem(forge.pki.certificateToPem(certificate));
  } catch {
    throw new Error('Invalid WWDR certificate input');
  }
}

export async function verifyAppleChain(cert: any, wwdr: any) {
  const rootUrls = [
    'https://www.apple.com/appleca/AppleIncRootCertificate.cer',
    'https://www.apple.com/certificateauthority/AppleRootCA-G2.cer',
    'https://www.apple.com/certificateauthority/AppleRootCA-G3.cer'
  ];
  const roots = await Promise.all(rootUrls.map(async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Unable to obtain Apple trust roots');
    const bytes = new Uint8Array(await response.arrayBuffer());
    const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
    return forge.pki.certificateFromAsn1(forge.asn1.fromDer(binary));
  }));
  forge.pki.verifyCertificateChain(forge.pki.createCaStore(roots), [cert, wwdr]);
}