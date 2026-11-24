import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Flag, X } from "lucide-react";
import { reelIsNative, reelPlatformLabel } from "@/lib/reels";
import VibeWatchPlayer from "@/components/vibes/feed/VibeWatchPlayer";
import VibesReportForm from "@/components/vibes/feed/VibesReportForm";
// The player's own frame/state/sound styling travels with it, so this modal
// renders the same player the feed does wherever it is opened from.
import "@/components/vibes/feed/VibesFeed.css";

// The player is created only when this modal opens, so a profile or feed page
// never loads one until the viewer taps a card. An uploaded vibe plays on a real
// <video> in this document where the browser can run HLS (native on iOS, hls.js
// over Media Source elsewhere), so an in-app mobile browser no longer depends on
// a third-party frame to start playback; the Mux iframe stays only as the
// fallback for a browser that can do neither. Nothing autoplays by itself.

export default function ReelEmbedModal({ reel, open, onClose }) {
  // One player, the same one the feed's Watch viewer uses, for whichever source
  // the stored record actually resolves to: a Mux upload, a direct video file or
  // a supported platform embed. Rebuilding the Mux id and embed URL locally here
  // is what sent an uploaded video with a direct file down the "still
  // processing" path, where it could never play at all.
  const isNative = reelIsNative(reel);
  const platform = reel?.reel_platform || reel?.platform;
  const [reporting, setReporting] = useState(false);
  useEffect(() => { if (!open) setReporting(false); }, [open]);

  // The dialog is capped to the screen it opens on, so a tall vertical player
  // never pushes its own controls out of reach on a phone.
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose?.(); }}>
      <DialogContent className={`vf-watch-dialog max-h-[96dvh] max-w-[420px] gap-0 overflow-y-auto border-white/10 bg-[#0b0b12] p-0 text-white [&>button]:hidden${platform === "tiktok" ? " vf-tiktok-dialog" : ""}`}>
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

        <div className={`vf-watch-dialog-body${platform === "tiktok" ? " vf-tiktok-modal-frame" : ""}`}>
          {reporting ? (
            <div className="max-h-[64dvh] overflow-y-auto px-4">
              <VibesReportForm vibe={reel} onClose={() => { setReporting(false); onClose?.(); }} />
            </div>
          ) : (
            // The player itself decides what to show: the video, the provider's
            // own embed, an honest processing/failed notice, or an exit to the
            // original — never a frame that looks playable and is not.
            <div className="px-4 pb-1">
              <VibeWatchPlayer vibe={reel} />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <p className="text-[11px] text-white/40">{reporting ? "Report content for moderation" : isNative ? "Baddie Reels upload" : `Playing from ${reelPlatformLabel(platform)}`}</p>
          {reporting ? <button type="button" onClick={() => setReporting(false)} className="text-[11px] font-semibold text-white/70 hover:text-white">Back to video</button> : <div className="flex items-center gap-3"><button type="button" onClick={() => setReporting(true)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-fuchsia-400/60 bg-fuchsia-500/15 px-3 text-[11px] font-bold text-fuchsia-200 hover:bg-fuchsia-500 hover:text-black"><Flag className="h-3.5 w-3.5" /> Report</button></div>}
        </div>
      </DialogContent>
    </Dialog>
  );
}