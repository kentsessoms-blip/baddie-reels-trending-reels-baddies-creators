import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Share2, Copy, Check } from "lucide-react";

// Focused QR modal for the public profile: scans to the live profile URL.
export default function PublicProfileQr({ open, onClose, url, displayName }) {
  const [copied, setCopied] = useState(false);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=12&color=0b0b12&bgcolor=ffffff&data=${encodeURIComponent(url)}`;

  const download = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = `${(displayName || "baddie").replace(/[^a-z0-9_-]/gi, "_")}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
    } catch { /* ignore */ }
  };

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: displayName || "BaddieLink profile", url }); }
      catch { /* cancelled */ }
    } else { await copy(); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { /* ignore */ }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xs rounded-3xl border-white/10 bg-[#0b0b12] text-white">
        <DialogHeader>
          <DialogTitle className="text-center text-base font-semibold">Profile QR</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 pt-1">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            <img src={qrUrl} alt={`QR code for ${displayName || "this profile"}`} className="h-44 w-44" />
          </div>
          <p className="max-w-[16rem] text-center text-xs text-white/55 break-words">{url}</p>
          <div className="grid w-full grid-cols-3 gap-2">
            <button onClick={download} className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">
              <Download className="h-4 w-4" /> Save
            </button>
            <button onClick={share} className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">
              <Share2 className="h-4 w-4" /> Share
            </button>
            <button onClick={copy} className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">
              {copied ? <Check className="h-4 w-4 text-fuchsia-400" /> : <Copy className="h-4 w-4" />} Copy
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}