import React from "react";
import { Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelViewLabel } from "@/lib/reels";

// The public identity block for a shared vibe: the creator, then the caption.
export default function VibeShareIdentity({ vibe }) {
  const creator = vibe?.creator || {};
  const caption = vibe?.caption || vibe?.title || "";
  const viewLabel = reelViewLabel(vibe?.view_count);
  return <div className="mt-4">
    <div className="flex items-center gap-3">
      {creator.photo_url
        ? <Image src={creator.photo_url} alt={creator.display_name || creator.username || "Creator"} className="h-11 w-11 rounded-full" fittingType="fill" />
        : <span className="grid h-11 w-11 place-items-center rounded-full bg-vibes-panel"><UserRound className="h-5 w-5" /></span>}
      <div className="min-w-0">
        {creator.username
          ? <Link to={`/${encodeURIComponent(creator.username)}`} className="block truncate text-base font-extrabold">@{creator.username}</Link>
          : <p className="text-base font-extrabold">Baddie Reels</p>}
        {creator.display_name && <p className="mt-0.5 truncate text-xs text-vibes-paper/70">{creator.display_name}</p>}
      </div>
    </div>
    {caption && <p className="mt-3 break-words text-sm leading-relaxed text-vibes-paper/90">{caption}</p>}
    {viewLabel && <p className="mt-2 text-xs font-semibold text-vibes-paper/70">{viewLabel}</p>}
  </div>;
}