import React from "react";
import { X, Share2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { useQrDataUrl } from "@/hooks/useQrDataUrl";

export default function DigitalTapQRModal({ open, onClose, tapUrl, displayName, onShare }) {
  const qrTarget = `${tapUrl}?source=qr`;
  const { dataUrl: qrDataUrl } = useQrDataUrl(qrTarget, { margin: 8, width: 600 });
  if (!open) return null;
  const share = async () => {
    onShare();
    if (navigator.share) await navigator.share({ title: displayName || "My Baddie Card", url: tapUrl }).catch(() => {});
    else { await navigator.clipboard.writeText(tapUrl); toast({ title: "Baddie Card link copied" }); }
  };
  const copy = async () => { await navigator.clipboard.writeText(tapUrl); onShare(); toast({ title: "Baddie Card link copied" }); };
  return <div className="fixed inset-0 z-[100] bg-[#0b0b12] text-white grid place-items-center px-5">
    <button onClick={onClose} aria-label="Close QR" className="absolute right-5 top-5 p-3 rounded-full bg-white/10 hover:bg-white/15"><X className="w-5 h-5" /></button>
    <div className="w-full max-w-sm text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-400">Digital Tap</p>
      <h2 className="text-2xl font-black mt-2">Tap or scan to view my Baddie Card</h2>
      <div className="mt-6 p-3 rounded-[2rem] bg-gradient-to-br from-fuchsia-500 to-pink-500 shadow-[0_0_50px_rgba(236,72,153,.3)]"><div className="p-5 rounded-[1.5rem] bg-white">{qrDataUrl ? <img src={qrDataUrl} alt="Baddie Card QR code" className="w-full aspect-square" /> : <div className="w-full aspect-square animate-pulse rounded bg-white/20" />}</div></div>
      <p className="mt-4 text-xs font-mono text-white/50 break-all">{tapUrl}</p>
      <div className="grid grid-cols-2 gap-3 mt-5"><Button onClick={share} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><Share2 className="w-4 h-4 mr-2" />Share link</Button><Button onClick={copy} variant="outline" className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10"><Copy className="w-4 h-4 mr-2" />Copy</Button></div>
    </div>
  </div>;
}