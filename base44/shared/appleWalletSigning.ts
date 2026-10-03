import forge from 'npm:node-forge@1.3.1';

export function sha1Hex(data: Uint8Array): string {
  const md = forge.md.sha1.create();
  md.update(Array.from(data).map((b: number) => String.fromCharCode(b)).join(''));
  return md.digest().toHex();
}

export function signManifest(manifestJson: string, passCert: any, passKey: any, wwdrCert: any): Uint8Array {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(manifestJson, 'utf8');
  p7.addCertificate(passCert);
  p7.addCertificate(wwdrCert);
  p7.addSigner({
    key: passKey, certificate: passCert, digestAlgorithm: forge.pki.oids.sha1,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date() }
    ]
  });
  p7.sign({ detached: true });
  const derBytes = forge.asn1.toDer(p7.toAsn1()).getBytes();
  return Uint8Array.from(derBytes, byte => byte.charCodeAt(0));
}