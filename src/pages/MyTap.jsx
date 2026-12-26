import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useQrDataUrl } from '@/hooks/useQrDataUrl';

// Full-screen "phone as card" view. This is the page the Home Screen shortcut
// opens, so the QR fills the screen with nothing else in the way.
export default function MyTap() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke('getOrCreateMemberIdentity', {})
      .then((res) => setData(res.data?.error ? null : res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const { dataUrl: qrImg } = useQrDataUrl(data?.qr_url || '', { margin: 2, width: 900 });

  if (loading) return <div className="mobile-fullscreen-page mobile-tap-page min-h-screen grid place-items-center bg-[#0b0b12]"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;

  if (!data) {
    return (
      <div className="mobile-fullscreen-page mobile-tap-page min-h-screen grid place-items-center bg-[#0b0b12] text-white px-6 text-center">
        <div className="space-y-4">
          <p className="text-white/70">We couldn't load your tap just now.</p>
          <Link to="/dashboard?tab=mytap" className="text-fuchsia-400 underline">Back to My Tap</Link>
        </div>
      </div>
    );
  }

  return (
    <main className="mobile-fullscreen-page mobile-tap-page min-h-screen bg-[#0b0b12] text-white flex flex-col items-center justify-between px-5 py-6">
      <header className="w-full max-w-md flex items-center justify-between">
        <Link to="/dashboard?tab=mytap" className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white min-h-[44px]">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <p className="text-xs uppercase tracking-widest text-white/40">My Tap</p>
      </header>

      <div className="flex flex-col items-center gap-4 py-6">
        <div className="rounded-3xl bg-white p-4 shadow-2xl">
          {qrImg ? <img src={qrImg} alt="My BaddieLink QR code" className="w-[min(78vw,22rem)] h-[min(78vw,22rem)]" /> : <div className="w-[min(78vw,22rem)] h-[min(78vw,22rem)] animate-pulse rounded bg-white/20" />}
        </div>
        <div className="text-center space-y-1">
          <p className="text-lg font-semibold">Scan to open my links</p>
          <p className="font-mono text-sm tracking-widest text-fuchsia-300">{data.member_id || data.member_number}</p>
        </div>
      </div>

      <footer className="w-full max-w-md space-y-1 text-center">
        <p className="text-xs text-white/40">Tip: raise your screen brightness for faster scanning.</p>
        <Link to="/dashboard" className="text-xs text-white/50 underline">BaddieLink dashboard</Link>
      </footer>
    </main>
  );
}