import React from "react";
import { ExternalLink, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelPlaceholderStyle, REEL_PLATFORM_META, reelThumbnailUrl } from "@/lib/reels";

// One card in the public /vibes feed: a vertical-scroll list of wide cards.
// The embed only loads when the card is opened, so nothing autoplays here.

export default function ReelFeedCard({ reel, onOpen, rank }) {
  const thumb = reelThumbnailUrl(reel);
  const platform = reel.reel_platform || reel.platform;
  const meta = REEL_PLATFORM_META[platform];
  const isNative = reel.source === "upload" || !!reel.mux_playback_id;
  const creator = reel.creator || {};

  return (
    <article className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <button
        type="button"
        onClick={() => onOpen?.(reel)}
        aria-label={`Play vibe: ${reel.title}`}
        className="relative block aspect-[9/16] w-[104px] shrink-0 overflow-hidden rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
        style={thumb ? undefined : reelPlaceholderStyle(creator.theme_color, platform)}
      >
        {thumb && <Image src={thumb} alt="" className="h-full w-full object-cover" fittingType="fill" focalPointY={0.35} />}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-black/55 ring-1 ring-white/25 backdrop-blur-sm">
            <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
          </span>
        </span>
        {reel.featured && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-fuchsia-500 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
            Featured
          </span>
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-fuchsia-300">
          {meta?.label || "Vibe"}
          {typeof rank === "number" && <span className="ml-2 text-white/30">#{rank}</span>}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-white/90">{reel.title}</h3>
        {creator.username && (
          <a
            href={`/@${creator.username}`}
            className="mt-1 inline-flex items-center gap-1 text-[11px] text-white/50 hover:text-white/80 focus:outline-none focus-visible:underline"
          >
            @{creator.username}
            {creator.premium && <span className="rounded-full bg-white/10 px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white/70">Premium</span>}
          </a>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-[11px] text-white/40">{reel.tap_count} tap{reel.tap_count === 1 ? "" : "s"}</span>
          <button
            type="button"
            onClick={() => onOpen?.(reel)}
            className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/15 px-3 py-1 text-[11px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <Play className="h-3 w-3" /> Play
          </button>
        </div>
        {reel.url && (
          <a
            href={reel.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-[10px] text-white/35 hover:text-white/60 focus:outline-none focus-visible:underline"
          >
            Open on {meta?.label || "platform"} <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}