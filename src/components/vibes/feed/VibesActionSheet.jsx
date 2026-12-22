import React from "react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import VibesEngagementPanel from "@/components/vibes/feed/VibesEngagementPanel";
import VibesReportForm from "@/components/vibes/feed/VibesReportForm";
import VibeShareSheet from "@/components/vibes/feed/VibeShareSheet";
import VibeWatchPlayer from "@/components/vibes/feed/VibeWatchPlayer";
import VibeMemberActions from "@/components/vibes/feed/VibeMemberActions";
import VibeCreatorHideButton from "@/components/vibes/feed/VibeCreatorHideButton";
import VibeOverflowMenu from "@/components/vibes/feed/VibeOverflowMenu";

export default function VibesActionSheet({ action, user, onClose, onAction, elevated = false }) {
  const vibe = action?.vibe;
  const kind = action?.type;
  const title = kind === "share" ? "Share this vibe" : kind === "likes" ? "Likes" : kind === "watch" ? "Watch vibe" : kind === "report" ? "Report vibe" : kind === "menu" ? "More" : "Comments";
  return <Sheet open={!!action} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className={`${kind === "share" ? "!gap-0 !rounded-t-2xl !border-0 !bg-[#23272f] !p-0 text-white" : kind === "watch" ? "vf-sheet vf-watch-sheet" : "vf-sheet"}${elevated ? " !z-[95]" : ""}`}>
      {kind === "share" && vibe ? (
        <VibeShareSheet key={vibe.id} vibe={vibe} user={user} onAction={onAction} onClose={onClose} />
      ) : (
        <>
          <SheetTitle className="text-vibes-paper">{title}</SheetTitle>
          <SheetDescription className="mt-2 text-vibes-paper/60">{vibe?.creator?.username ? `@${vibe.creator.username} · Baddie Reels` : "Baddie Reels"}</SheetDescription>
          {vibe && (kind === "report" ? <VibesReportForm key={vibe.id} vibe={vibe} onClose={onClose} /> : kind === "menu" ? <VibeOverflowMenu key={`menu-${vibe.id}`} vibe={vibe} user={user} onAction={onAction} onClose={onClose} /> : kind === "likes" || kind === "comments" ? <VibesEngagementPanel kind={kind} vibe={vibe} user={user} /> : <><VibeWatchPlayer vibe={vibe} /><VibeMemberActions key={vibe.id} vibe={vibe} user={user} onAction={onAction} /><VibeCreatorHideButton key={`hide-${vibe.id}`} vibe={vibe} user={user} onDone={onClose} /></>)}
        </>
      )}
    </SheetContent>
  </Sheet>;
}