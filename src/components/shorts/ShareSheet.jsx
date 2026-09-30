import React, { useState } from "react";
import { Copy, Check, Share2, ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { shortShareUrl, shortCaptionText } from "@/lib/shorts";

// Share sheet: native share when available, otherwise copy link plus explicit
// destinations. A successful share is reported to the backend for the count.
export default function ShareSheet({ short, open, onClose, onShared }) {
  const [copied, setCopied] = useState(false);
  const url = shortShareUrl(short.short_code);
  const text = shortCaptionText(short);

  const nativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Baddie Shorts", text, url });
        onShared?.();
        onClose();
        return;
      } catch {
        // user dismissed or share unavailable — fall through to copy
      }
    }
    await copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onShared?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const openLink = (href, label) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={() => onShared?.()}
      className="flex min-h-[44px] items-center justify-between rounded-2xl border border-white/12 bg-white/5 px-4 text-sm font-semibold text-white/90 hover:border-fuchsia-400/50"
    >
      {label}
      <ExternalLink className="h-4 w-4 text-white/40" />
    </a>
  );

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="bottom" className="rounded-t-3xl border-white/10 bg-[#12121a] p-0 text-white">
        <SheetHeader className="border-b border-white/10 px-4 py-3">
          <SheetTitle className="text-sm font-bold text-white">Share this Short</SheetTitle>
        </SheetHeader>

        <div className="space-y-2 px-4 py-4">
          <button
            type="button"
            onClick={nativeShare}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-fuchsia-500 text-sm font-bold text-white hover:bg-fuchsia-400"
          >
            <Share2 className="h-4 w-4" /> Share
          </button>

          <button
            type="button"
            onClick={copy}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 text-sm font-semibold text-white/90"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
            {copied ? "Link copied" : `baddielink.me/short/${short.short_code}`}
          </button>

          {openLink(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "Post on X")}
          {openLink(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "Share on Facebook")}
          {openLink(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${text} ${url}`)}`, "Send on WhatsApp")}
        </div>
      </SheetContent>
    </Sheet>
  );
}