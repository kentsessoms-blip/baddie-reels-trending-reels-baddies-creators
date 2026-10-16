import React from "react";
import { ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { reelPlatformLabel } from "@/lib/reels";
import VibesEngagementPanel from "@/components/vibes/feed/VibesEngagementPanel";
import VibesReportForm from "@/components/vibes/feed/VibesReportForm";
import VibesShareControls from "@/components/vibes/feed/VibesShareControls";

export default function VibesActionSheet({ action, user, onClose }) {
  const vibe = action?.vibe;
  const kind = action?.type;
  const source = !!vibe?.url && vibe?.source !== "upload" && !vibe?.mux_playback_id;
  const title = kind === "share" ? "Share this vibe" : kind === "likes" ? "Likes" : kind === "watch" ? "Watch vibe" : kind === "report" ? "Report vibe" : "Comments";
  return <Sheet open={!!action} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className="vf-sheet">
      <SheetTitle className="text-vibes-paper">{title}</SheetTitle>
      <SheetDescription className="mt-2 text-vibes-paper/60">{vibe?.creator?.username ? `@${vibe.creator.username} · BaddieVibes` : "BaddieVibes"}</SheetDescription>
      {vibe && (kind === "share" ? <VibesShareControls key={vibe.id} vibe={vibe} /> : kind === "report" ? <VibesReportForm key={vibe.id} vibe={vibe} onClose={onClose} /> : kind === "likes" || kind === "comments" ? <VibesEngagementPanel kind={kind} vibe={vibe} user={user} /> : <div className="py-6">
        <p className="text-sm leading-relaxed text-vibes-paper/70">{source ? `Open this vibe on ${reelPlatformLabel(vibe.platform)} to watch it.` : "This vibe is ready to watch in the feed."}</p>
        {source && <a href={vibe.url} target="_blank" rel="noreferrer" className="vf-primary mt-6">Open on {reelPlatformLabel(vibe.platform)}<ExternalLink className="h-4 w-4" /></a>}
      </div>)}
    </SheetContent>
  </Sheet>;
}