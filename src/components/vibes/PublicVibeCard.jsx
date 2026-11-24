import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelIsPlayable, reelThumbnailUrl } from "@/lib/reels";

// The site's own logo asset. A card that stored no thumbnail shows BaddieLink
// branding here — never a third-party favicon, and in particular never the
// favicon of the origin serving the video itself, which is what put a platform
// logo in place of the video this card was advertising.
const BADDIE_LINK_LOGO = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/bb078dce3_logo.png";

export default function PublicVibeCard({ vibe, onOpen, className = "" }) {
  const creator = vibe.creator || {};
  const thumbnail = reelThumbnailUrl(vibe);
  // Only an entry with a real source is offered as something to watch: the play
  // control appears when the tap actually plays a video, and stays off otherwise.
  const playable = reelIsPlayable(vibe);
  const name = creator.username ? `@${creator.username}` : "Baddie Reels";
  return (
    <button type="button" onClick={() => onOpen(vibe)} aria-label={`${playable ? "Watch" : "Open"} ${vibe.title || "Baddie Reel"} by ${name}`} className={`group relative aspect-video md:aspect-[9/16] overflow-hidden rounded-3xl border border-vibes-paper/10 bg-vibes-panel text-left shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-vibes-pink ${className}`}>
      {thumbnail ? <Image src={thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" fittingType="fill" focalPointY={0.35} /> : <span className="grid h-full place-items-center bg-gradient-to-b from-vibes-panel to-vibes-surface p-10"><Image src={BADDIE_LINK_LOGO} alt="" loading="lazy" className="w-full opacity-90" fittingType="fit" /></span>}
      <span className="absolute inset-0 bg-gradient-to-t from-vibes-surface via-transparent to-vibes-surface/20" />
      {playable && <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-vibes-surface/75 text-vibes-paper backdrop-blur"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>}
      <span className="absolute inset-x-3 bottom-3 flex items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-vibes-paper/40 bg-vibes-panel text-xs font-bold">
          {creator.photo_url ? <Image src={creator.photo_url} alt="" loading="lazy" className="h-full w-full object-cover" fittingType="fill" /> : name.slice(1, 2).toUpperCase()}
        </span>
        <span className="min-w-0"><strong className="block truncate text-sm text-vibes-paper">{name}</strong><span className="block truncate text-[10px] text-vibes-paper/60">{creator.display_name || vibe.title || "Baddie Reel"}</span></span>
      </span>
    </button>
  );
}