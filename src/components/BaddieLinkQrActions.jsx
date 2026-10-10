import React, { useEffect, useState } from 'react';
import { cardTapUrl } from '@/lib/profileUrl';
import { toPngDataUrl } from '@/lib/qrCode';

export default function BaddieLinkQrActions({ card }) {
  const [message, setMessage] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const url = cardTapUrl(card.card_code) + '?source=qr';

  useEffect(() => {
    toPngDataUrl(url, { margin: 2, color: '#0b0b12', background: '#ffffff', width: 400 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [url]);

  const download = async () => {
    if (!qrDataUrl) { setMessage('Could not generate the QR. Please try again.'); return; }
    try {
      const a = document.createElement('a');
      a.href = qrDataUrl;
      a.download = `BaddieLink-${card.card_code}.png`;
      a.click();
      setMessage('QR saved.');
    } catch { setMessage('Could not download the QR.'); }
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ url, title: 'My BaddieLink' });
      else { await navigator.clipboard.writeText(url); setMessage('QR link copied.'); }
    } catch { setMessage('Could not share right now.'); }
  };
  return (
    <div className="space-y-2">
      {qrDataUrl ? <img src={qrDataUrl} alt={`BaddieLink QR code for ${card.card_code}`} className="h-24 w-24 bg-white rounded-lg p-1" /> : <div className="h-24 w-24 bg-white rounded-lg animate-pulse" />}
      <div className="flex gap-3 text-xs text-fuchsia-300">
        <button type="button" onClick={download}>Download QR</button>
        <button type="button" onClick={share}>Share QR link</button>
      </div>
      {message && <p role="status" className="text-xs text-white/60">{message}</p>}
    </div>
  );
}