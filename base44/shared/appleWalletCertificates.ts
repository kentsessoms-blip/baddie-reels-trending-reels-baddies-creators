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
  const fail = (code: string) => {
    const error = new Error('Apple certificate chain validation failed');
    Object.assign(error, { walletChainCode: code });
    throw error;
  };
  const now = new Date();
  const valid = (c: any) => now >= c.validity.notBefore && now <= c.validity.notAfter;
  if (!valid(cert) || !valid(wwdr)) fail('certificate_validity');
  if (!cert.isIssuer(wwdr)) fail('intermediate_issuer_mismatch');
  try {
    if (!wwdr.verify(cert)) fail('certificate_signature');
  } catch { fail('certificate_signature'); }

  // Select only the issuer's official trust anchor. Parsing every Apple root
  // previously failed on the unrelated EC G3 root in this RSA verifier.
  const rootSources = {
    'Apple Root CA': {
      url: 'https://www.apple.com/appleca/AppleIncRootCertificate.cer',
      sha256: 'b0b1730ecbc7ff4505142c49f1295e6eda6bcaed7e2c68c5be91b5a11001f024'
    },
    'Apple Root CA - G2': {
      url: 'https://www.apple.com/certificateauthority/AppleRootCA-G2.cer',
      sha256: 'c2b9b042dd57830e7d117dac55ac8ae19407d38e41d88f3215bc3a890444a050'
    }
  };
  const source = rootSources[wwdr.issuer.getField('CN')?.value];
  if (!source) fail('unsupported_trust_root');
  let binary;
  try {
    const response = await fetch(source.url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const bytes = new Uint8Array(await response.arrayBuffer());
    binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
  } catch { fail('trust_root_download'); }
  const hash = forge.md.sha256.create();
  hash.update(binary);
  if (hash.digest().toHex() !== source.sha256) fail('trust_root_integrity');
  let root;
  try { root = forge.pki.certificateFromAsn1(forge.asn1.fromDer(binary)); }
  catch { fail('trust_root_parsing'); }
  if (!wwdr.isIssuer(root)) fail('trust_root_issuer_mismatch');
  if (!valid(root)) fail('trust_root_validity');
  try {
    if (!root.verify(wwdr)) fail('intermediate_signature');
  } catch { fail('intermediate_signature'); }
  try {
    forge.pki.verifyCertificateChain(forge.pki.createCaStore([root]), [cert, wwdr]);
  } catch { fail('chain_constraints'); }
}