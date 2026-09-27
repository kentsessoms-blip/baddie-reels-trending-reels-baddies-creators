import React, { useState } from 'react';
import { cardTapUrl } from '@/lib/profileUrl';
export default function BaddieLinkQrActions({ card }) {
  const [message, setMessage] = useState('');
  const url = cardTapUrl(card.card_code) + '?source=qr';
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(url)}`;
  const download = async () => { try { const response = await fetch(qr); if (!response.ok) throw new Error(); const blob = await response.blob(); const object = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = object; a.download = `BaddieLink-${card.card_code}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(object), 1000); setMessage('QR saved.'); } catch { setMessage('Could not download the QR. Try opening it in a new tab and saving the image.'); } };
  const share = async () => { try { if (navigator.share) await navigator.share({ url, title: 'My BaddieLink' }); else { await navigator.clipboard.writeText(url); setMessage('QR link copied.'); } } catch { setMessage('Could not share right now.'); } };
  return <div className="space-y-2"><img src={qr} alt={`BaddieLink QR code for ${card.card_code}`} className="h-24 w-24 bg-white rounded-lg p-1" /><div className="flex gap-3 text-xs text-fuchsia-300"><button type="button" onClick={download}>Download QR</button><button type="button" onClick={share}>Share QR link</button></div>{message && <p role="status" className="text-xs text-white/60">{message}</p>}</div>;
}