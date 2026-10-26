import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink, Flag, X } from "lucide-react";
import { reelEmbedUrl, reelPlatformLabel, reelIsNative, muxPlayerEmbedUrl } from "@/lib/reels";
import { canPlayHls } from "@/lib/muxPlayback";
import MuxHlsVideo from "@/components/vibes/feed/MuxHlsVideo";
import VibesReportForm from "@/components/vibes/feed/VibesReportForm";
// The in-document player's frame/state/sound styling travels with it, so this
// modal renders the same player the feed does wherever it is opened from.
import "@/components/vibes/feed/VibesFeed.css";

// The player is created only when this modal opens, so a profile or feed page
// never loads one until the viewer taps a card. An uploaded vibe plays on a real
// <video> in this document where the browser can run HLS (native on iOS, hls.js
// over Media Source elsewhere), so an in-app mobile browser no longer depends on
// a third-party frame to start playback; the Mux iframe stays only as the
// fallback for a browser that can do neither. Nothing autoplays by itself.

export default function ReelEmbedModal({ reel, open, onClose }) {
  const isNative = reelIsNative(reel);
  const muxPlaybackId = isNative ? reel?.mux_playback_id || reel?.playback_id : null;
  const playerUrl = muxPlaybackId ? muxPlayerEmbedUrl(muxPlaybackId) : null;
  const embed = !isNative && reel ? reelEmbedUrl(reel) : null;
  const platform = reel?.reel_platform || reel?.platform;
  const [reporting, setReporting] = useState(false);
  useEffect(() => { if (!open) setReporting(false); }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose?.(); }}>
      <DialogContent className={`max-w-[420px] gap-0 border-white/10 bg-[#0b0b12] p-0 text-white [&>button]:hidden${platform === "tiktok" ? " vf-tiktok-dialog" : ""}`}>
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

        <div className={`aspect-[9/16] w-full bg-black${platform === "tiktok" ? " vf-tiktok-modal-frame" : ""}`}>
          {reporting ? <div className="h-full overflow-y-auto px-4"><VibesReportForm vibe={reel} onClose={() => { setReporting(false); onClose?.(); }} /></div> : open && muxPlaybackId && canPlayHls() ? (
            <div className="relative h-full w-full bg-black">
              <MuxHlsVideo playbackId={muxPlaybackId} playing />
            </div>
          ) : open && playerUrl ? (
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
          <p className="text-[11px] text-white/40">{reporting ? "Report content for moderation" : isNative ? "BaddieVibes upload" : `Playing from ${reelPlatformLabel(platform)}`}</p>
          {reporting ? <button type="button" onClick={() => setReporting(false)} className="text-[11px] font-semibold text-white/70 hover:text-white">Back to video</button> : <div className="flex items-center gap-3"><button type="button" onClick={() => setReporting(true)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-fuchsia-400/60 bg-fuchsia-500/15 px-3 text-[11px] font-bold text-fuchsia-200 hover:bg-fuchsia-500 hover:text-black"><Flag className="h-3.5 w-3.5" /> Report</button>{reel?.url && (
            <a
              href={reel.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300 hover:underline focus:outline-none focus-visible:underline"
            >
              Open <ExternalLink className="h-3 w-3" />
            </a>
          )}</div>}
        </div>
      </DialogContent>
    </Dialog>
  );
}