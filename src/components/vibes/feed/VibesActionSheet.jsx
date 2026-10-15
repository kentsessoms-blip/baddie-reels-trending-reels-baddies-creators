import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { reelPlatformLabel } from "@/lib/reels";
import VibesShareControls from "@/components/vibes/feed/VibesShareControls";

export default function VibesActionSheet({ action, onClose }) {
  const vibe = action?.vibe;
  const kind = action?.type;
  const source = !!vibe?.url && vibe?.source !== "upload" && !vibe?.mux_playback_id;
  const title = kind === "share" ? "Share this vibe" : kind === "likes" ? "Likes" : "Comments";
  return <Sheet open={!!action} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className="vf-sheet">
      <SheetTitle className="text-vibes-paper">{title}</SheetTitle>
      <SheetDescription className="mt-2 text-vibes-paper/60">{vibe?.creator?.username ? `@${vibe.creator.username} · BaddieVibes` : "BaddieVibes"}</SheetDescription>
      {vibe && (kind === "share" ? <VibesShareControls key={vibe.id} vibe={vibe} /> : <div className="py-6">
        <p className="text-sm leading-relaxed text-vibes-paper/70">{source ? `${title} live on ${reelPlatformLabel(vibe.platform)}. Open the original video to join in; the source platform's counts aren't shared with BaddieVibes.` : `${title} aren't enabled for uploaded vibes in the current feed.`}</p>
        {source ? <a href={vibe.url} target="_blank" rel="noreferrer" className="vf-primary mt-6">Open on {reelPlatformLabel(vibe.platform)}<ExternalLink className="h-4 w-4" /></a>
          : vibe.creator?.username && <Link to={`/${encodeURIComponent(vibe.creator.username)}`} className="vf-pill mt-6">Visit profile</Link>}
      </div>)}
    </SheetContent>
  </Sheet>;
}