import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelThumbnailUrl, reelPlaceholderStyle, REEL_PLATFORM_META } from "@/lib/reels";
import VibeFeedStatusBadge from "@/components/reels/VibeFeedStatusBadge";

// One reel card: thumbnail, play overlay, platform label. Used by the profile
// strip and the dashboard manager. The embed itself is never loaded here — the
// parent opens ReelEmbedModal on tap.

export default function ReelThumbCard({ reel, theme, onOpen, className = "" }) {
  const thumb = reelThumbnailUrl(reel);
  const platform = reel.reel_platform || reel.platform;
  const meta = REEL_PLATFORM_META[platform];
  const title = reel.title || reel.label || "Vibe";

  return (
    <button
      type="button"
      onClick={() => onOpen?.(reel)}
      aria-label={`Play vibe: ${title}`}
      className={`w-[124px] shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${className}`}
    >
      <span
        className="relative block aspect-[9/16] overflow-hidden rounded-2xl border border-white/10"
        style={thumb ? undefined : reelPlaceholderStyle(theme, platform)}
      >
        {thumb ? (
          <Image src={thumb} alt="" className="h-full w-full object-cover" fittingType="fill" focalPointY={0.35} />
        ) : (
          <span className="absolute inset-x-0 bottom-6 text-center font-heading text-[10px] font-black uppercase tracking-[0.2em] text-white/70">
            {meta?.label || "Vibe"}
          </span>
        )}

        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-black/55 ring-1 ring-white/25 backdrop-blur-sm">
            <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
          </span>
        </span>

        <span className="absolute left-1.5 top-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/85">
          {meta?.label || "Vibe"}
        </span>

        {reel.reel_pinned && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-fuchsia-500 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
            Featured
          </span>
        )}
      </span>
      <span className="mt-1.5 block truncate text-xs font-semibold text-white/85">{title}</span>
      <VibeFeedStatusBadge status={reel.reel_status} feedOnly className="mt-1" />
    </button>
  );
}