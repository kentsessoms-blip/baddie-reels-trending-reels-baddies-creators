import JSZip from 'jszip';

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function dataUrlToBlob(dataUrl) {
  const [meta, b64] = String(dataUrl).split(',');
  const mime = (meta.match(/data:([^;]+)/) || [])[1] || 'image/png';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function downloadQrPng(qr) {
  downloadBlob(dataUrlToBlob(qr.qr_png), `${qr.card_code}.png`);
}

export async function downloadQrZip(qrs, label) {
  const zip = new JSZip();
  qrs.forEach((q) => zip.file(`${q.card_code}.png`, q.qr_png.split(',')[1], { base64: true }));
  const name = `${(label || 'baddielink').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-qr-codes.zip`;
  downloadBlob(await zip.generateAsync({ type: 'blob' }), name);
}

// Operator record for a batch: one-time activation secrets are printed on
// separate packaging and are never encoded on the chip or the QR.
export function downloadInventoryCsv(products, label, privateCopy = false) {
  const header = privateCopy ? 'product_id,private_activation_secret' : 'product_id,tap_url,product_type';
  const rows = products.map((p) => (privateCopy ? [p.card_code, p.claim_secret] : [p.card_code, p.tap_url, p.product_type]).map((value) => '"' + String(value || '').replace(/"/g, '""') + '"').join(','));
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `${(label || 'baddielink').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${privateCopy ? 'private-activation' : 'public-printing'}.csv`);
}

// Free giveaway batch: the printer needs one row per card with its own code and
// its own activation URL. There is no secret column — these cards have no PIN.
export function downloadFreeCardCsv(products, label) {
  const header = 'product_id,card_code,activation_url';
  const rows = products.map((p) =>
    [p.card_code, p.card_code, p.tap_url]
      .map((value) => '"' + String(value || '').replace(/"/g, '""') + '"')
      .join(','),
  );
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `${(label || 'baddielink').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-free-cards.csv`);
}

export function printQrSheet(qrs, label) {
  const win = window.open('', '_blank');
  if (!win) return false;
  const cards = qrs
    .map(
      (q) =>
        `<div class="card"><img src="${q.qr_png}" alt="QR for ${q.card_code}" /><p class="code">${q.card_code}</p><p class="url">${q.tap_url}</p></div>`,
    )
    .join('');
  win.document.write(`<!doctype html><html><head><title>BaddieLink QR codes</title><style>
    body{font-family:Arial,Helvetica,sans-serif;margin:18px;color:#111}
    h1{font-size:16px;margin:0 0 4px}
    p.note{font-size:10px;color:#555;margin:0 0 16px}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
    .card{border:1px solid #ccc;border-radius:8px;padding:10px;text-align:center;page-break-inside:avoid}
    .card img{width:100%;max-width:190px;height:auto}
    .code{font-weight:700;font-size:13px;margin:6px 0 0}
    .url{font-size:9px;color:#555;word-break:break-all;margin:2px 0 0}
  </style></head><body>
    <h1>BaddieLink product QR codes${label ? ` — ${label}` : ''}</h1>
    <p class="note">Every QR here encodes that product's permanent /t/ URL — the same URL programmed on its NFC chip. Activation secrets are not on this sheet.</p>
    <div class="grid">${cards}</div>
  </body></html>`);
  win.document.close();
  win.focus();
  win.print();
  return true;
}