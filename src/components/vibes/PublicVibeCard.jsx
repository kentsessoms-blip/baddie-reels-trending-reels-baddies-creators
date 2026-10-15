import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelThumbnailUrl } from "@/lib/reels";

function favicon(url) {
  try { return `${new URL(url).origin}/favicon.ico`; } catch { return ""; }
}
export default function PublicVibeCard({ vibe, onOpen, className = "" }) {
  const creator = vibe.creator || {};
  const thumbnail = reelThumbnailUrl(vibe);
  const image = thumbnail || favicon(vibe.url);
  const name = creator.username ? `@${creator.username}` : "BaddieVibes";
  return (
    <button type="button" onClick={() => onOpen(vibe)} aria-label={`Open ${vibe.title || "BaddieVibe"} by ${name}`} className={`group relative aspect-[9/16] overflow-hidden rounded-3xl border border-vibes-paper/10 bg-vibes-panel text-left shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-vibes-pink ${className}`}>
      {image ? <Image src={image} alt="" loading="lazy" className={thumbnail ? "h-full w-full object-cover transition duration-500 group-hover:scale-105" : "h-full w-full object-contain p-16"} fittingType={thumbnail ? "fill" : "fit"} focalPointY={0.35} /> : <div className="grid h-full place-items-center bg-gradient-to-b from-vibes-panel to-vibes-surface text-xs font-bold uppercase tracking-[.24em] text-vibes-paper/45">BaddieVibes</div>}
      <span className="absolute inset-0 bg-gradient-to-t from-vibes-surface via-transparent to-vibes-surface/20" />
      <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-vibes-surface/75 text-vibes-paper backdrop-blur"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>
      <span className="absolute inset-x-3 bottom-3 flex items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-vibes-paper/40 bg-vibes-panel text-xs font-bold">
          {creator.photo_url ? <Image src={creator.photo_url} alt="" loading="lazy" className="h-full w-full object-cover" fittingType="fill" /> : name.slice(1, 2).toUpperCase()}
        </span>
        <span className="min-w-0"><strong className="block truncate text-sm text-vibes-paper">{name}</strong><span className="block truncate text-[10px] text-vibes-paper/60">{creator.display_name || vibe.title || "BaddieVibe"}</span></span>
      </span>
    </button>
  );
}