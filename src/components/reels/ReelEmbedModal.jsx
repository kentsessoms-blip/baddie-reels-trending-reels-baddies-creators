import React from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink, X } from "lucide-react";
import { reelEmbedUrl, reelPlatformLabel, reelIsNative, muxPlayerEmbedUrl } from "@/lib/reels";

// The third-party embed is created only when this modal opens, so a profile or
// feed page never loads a player until the viewer taps a card. Nothing here
// autoplays on its own: the platform's own player controls playback.

export default function ReelEmbedModal({ reel, open, onClose }) {
  const isNative = reelIsNative(reel);
  const muxPlaybackId = isNative ? reel?.mux_playback_id || reel?.playback_id : null;
  const playerUrl = muxPlaybackId ? muxPlayerEmbedUrl(muxPlaybackId) : null;
  const embed = !isNative && reel ? reelEmbedUrl(reel) : null;
  const platform = reel?.reel_platform || reel?.platform;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose?.(); }}>
      <DialogContent className="max-w-[420px] gap-0 border-white/10 bg-[#0b0b12] p-0 text-white [&>button]:hidden">
        <DialogTitle className="sr-only">{reel?.title || "Vibe"}</DialogTitle>

        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{reel?.title || "Vibe"}</p>
            <p className="text-[11px] text-white/45">{reelPlatformLabel(platform)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vibe"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-white/60 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-[9/16] w-full bg-black">
          {open && playerUrl ? (
            <iframe
              key={playerUrl}
              src={playerUrl}
              title={reel?.title || "Vibe"}
              className="h-full w-full border-0"
              loading="lazy"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : open && embed ? (
            <iframe
              key={embed}
              src={embed}
              title={reel?.title || "Vibe"}
              className="h-full w-full border-0"
              loading="lazy"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="grid h-full place-items-center px-6 text-center text-xs text-white/45">
              {isNative ? "This video is still processing — check back in a moment." : "This vibe can’t be embedded here — open it on the platform instead."}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <p className="text-[11px] text-white/40">{isNative ? "BaddieVibes upload" : `Playing from ${reelPlatformLabel(platform)}`}</p>
          {reel?.url && (
            <a
              href={reel.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300 hover:underline focus:outline-none focus-visible:underline"
            >
              Open <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}