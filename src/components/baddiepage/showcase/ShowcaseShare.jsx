import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone, Nfc, QrCode, Copy, Share2 } from 'lucide-react';
import PublicProfileQr from '@/components/PublicProfileQr';
export default function ShowcaseShare() {
  const [qr, setQr] = useState(false), [notice, setNotice] = useState('');
  const url = window.location.origin + window.location.pathname;
  const copy = async () => { try { await navigator.clipboard.writeText(url); setNotice('Link copied'); } catch { setNotice('Copy this address: ' + url); } };
  const share = async () => { try { if (navigator.share) await navigator.share({ title: 'BaddiePage', url }); else await copy(); } catch (e) { if (e.name !== 'AbortError') setNotice('Sharing unavailable. Copy the link instead.'); } };
  return <section id="share-showcase" className="bps-panel bps-share"><h2>Share My BaddiePage</h2><p>Tap, scan or send your profile.</p><div className="bps-share-grid"><Link to="/my-tap"><Smartphone />Phone Tap</Link><Link to="/tap"><Nfc />NFC</Link><button onClick={() => setQr(true)}><QrCode />QR</button><button onClick={copy}><Copy />Copy Link</button><button onClick={share}><Share2 />Share</button></div>{notice && <p role="status">{notice}</p>}<div className="bps-tap-offer"><Link to="/tap">Get a BaddieTap →</Link><p>Keychains · Phone Stickers · NFC Cards</p></div><PublicProfileQr open={qr} onClose={() => setQr(false)} url={url} displayName="BaddiePage showcase" /></section>;
}