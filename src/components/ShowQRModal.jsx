import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Share2, Copy, Check } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { profileUrl } from "@/lib/profileUrl";

export default function ShowQRModal({ open, onClose, username, displayName, nearbyMode = false }) {
  const [copied, setCopied] = useState(false);
  const canonicalUrl = profileUrl(username);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(canonicalUrl)}`;

  const download = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `baddie-qr-${username}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { toast({ title: "Download failed", variant: "destructive" }); }
  };

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: displayName || "My Baddie Card", url: canonicalUrl }); }
      catch { /* user cancelled */ }
    } else { copy(); }
  };

  const copy = () => {
    navigator.clipboard.writeText(canonicalUrl);
    setCopied(true);
    toast({ title: "Link copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#0b0b12] border-white/10 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">{nearbyMode ? "Share phone to phone" : "My Baddie QR"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 pt-2">
          {nearbyMode && <p className="text-center text-sm text-white/70">Have the other person scan this code, or tap Share to choose AirDrop or Quick Share if your phone offers it. Direct phone-to-phone NFC isn't supported by the web app.</p>}
          <div className="p-4 bg-white rounded-2xl">
            <img src={qrUrl} alt={`QR code for ${displayName || 'your Baddie Profile'}`} className="w-56 h-56" />
          </div>
          <p className="text-sm text-white/60 text-center">{canonicalUrl}</p>
          <div className="flex gap-2 w-full">
            <Button onClick={download} variant="outline" className="flex-1 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
              <Download className="w-4 h-4 mr-1.5" /> Save
            </Button>
            <Button onClick={share} variant="outline" className="flex-1 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
              <Share2 className="w-4 h-4 mr-1.5" /> Share
            </Button>
            <Button onClick={copy} variant="outline" className="flex-1 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
              {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />} Copy
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}