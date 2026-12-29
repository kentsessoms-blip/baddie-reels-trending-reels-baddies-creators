import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Download, Copy, Check, Share2, Maximize2, QrCode, Loader2, Smartphone } from 'lucide-react';
import { toPngDataUrl } from '@/lib/qrCode';
import { useQrDataUrl } from '@/hooks/useQrDataUrl';
import AddToHomeScreenGuide from '@/components/dashboard/AddToHomeScreenGuide';
import MyTapCardUpsell from '@/components/tap/MyTapCardUpsell';

// "My Tap" — the free digital card: the member's own QR, full screen, on their
// phone. Phone as card, no hardware needed.
export default function MyTapPanel({ user, profile, entitlement, onOpenTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    base44.functions.invoke('getOrCreateMemberIdentity', {})
      .then((res) => {
        if (res.data?.error) throw new Error(res.data.error);
        setData(res.data);
      })
      .catch((e) => toast({ title: e.response?.data?.error || e.message || 'Unable to load your tap', variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const { dataUrl: qrImg } = useQrDataUrl(data?.qr_url || '', { margin: 4, width: 420 });
  const shareUrl = data?.profile_url || data?.qr_url || '';

  const downloadQr = async () => {
    if (!data?.qr_url) return;
    try {
      const dataUrl = await toPngDataUrl(data.qr_url, { margin: 6, width: 1000 });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'baddielink-my-tap-qr.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      toast({ title: 'Could not generate your QR', variant: 'destructive' });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: 'Copy failed — long-press the link instead', variant: 'destructive' });
    }
  };

  const shareTap = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      try { await navigator.share({ title: profile?.display_name || 'My BaddieLink', text: 'Scan or tap to open my links', url: shareUrl }); return; }
      catch { /* member dismissed the sheet */ }
    }
    await copyLink();
  };

  if (loading) return <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  if (!data) return null;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-fuchsia-400" />
          <h2 className="font-semibold">My Tap</h2>
        </div>
        <p className="text-sm text-white/60 mt-1">Your phone is your card. Show this QR and anyone can scan it — no app to install, no hardware needed. It stays the same even if you change your username.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            {qrImg ? <img src={qrImg} alt="My BaddieLink QR code" className="w-56 h-56" /> : <div className="w-56 h-56 animate-pulse rounded bg-white/20" />}
          </div>
          <div className="text-center">
            <p className="font-mono text-sm tracking-widest text-fuchsia-300">{data.member_id || data.member_number}</p>
            <p className="text-[11px] text-white/40 mt-1 break-all max-w-[16rem]">{data.qr_url}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2">
          <Link to="/my-tap" className="sm:col-span-2">
            <Button className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><Maximize2 className="w-4 h-4" /> Show it full screen</Button>
          </Link>
          <Button variant="outline" onClick={downloadQr} className="min-h-[44px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10"><Download className="w-4 h-4" /> Download my QR</Button>
          <Button variant="outline" onClick={copyLink} className="min-h-[44px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy my link
          </Button>
          <Button variant="outline" onClick={shareTap} className="sm:col-span-2 min-h-[44px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10"><Share2 className="w-4 h-4" /> Share my tap</Button>
        </div>
        <p className="text-[11px] text-white/40 flex items-start gap-1.5"><QrCode className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Downloaded QR is yours to keep: set it as your lock screen, print it on a business card, or drop it in your stories.</p>
      </div>

      <AddToHomeScreenGuide />

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Physical card</p>
        {data.primary_card ? (
          <p className="text-sm text-white/60">Connected: <span className="font-mono text-fuchsia-300">{data.primary_card.card_code}</span>{data.primary_card.assigned_username ? ` → @${data.primary_card.assigned_username}` : ''}. Your QR above works whether or not you carry it.</p>
        ) : (
          <p className="text-sm text-white/60">No card connected yet — and you don't need one. My Tap works on its own, free.</p>
        )}
      </div>

      <MyTapCardUpsell premium={!!entitlement?.premium} onOpen={() => onOpenTab?.('get-tap')} />
    </div>
  );
}