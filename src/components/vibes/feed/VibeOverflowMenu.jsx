import React, { useState } from "react";
import { Flag, Loader2, Share2, ThumbsDown } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import VibeCreatorHideButton from "@/components/vibes/feed/VibeCreatorHideButton";
import { toast } from "@/components/ui/use-toast";

// The Vibe's overflow actions. "Not interested" hides this one vibe and softens
// its tags for this member only — the creator's Vibe is never deleted, edited or
// hidden from anyone else.
export default function VibeOverflowMenu({ vibe, user, onAction, onClose }) {
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  const notInterested = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("manageFeedPreferences", {
        action: "not_interested",
        vibe_id: vibe.id,
      });
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      toast({ title: "Noted", description: "You'll see fewer vibes like this one." });
      // The feed reads the stored preference, so it is refetched rather than
      // filtered in the browser.
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      onClose?.();
    } catch {
      toast({ title: "That didn't work", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return <div className="space-y-2">
    <button
      type="button"
      onClick={notInterested}
      disabled={busy}
      className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-vibes-paper/15 px-4 text-left text-sm font-semibold text-vibes-paper/85 transition hover:bg-vibes-paper/5 disabled:opacity-60"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ThumbsDown className="h-4 w-4" aria-hidden="true" />}
      Not interested
    </button>
    <VibeCreatorHideButton vibe={vibe} user={user} onDone={onClose} />
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={() => onAction?.("share", vibe)} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-vibes-paper/15 text-[13px] font-semibold text-vibes-paper/80">
        <Share2 className="h-4 w-4" aria-hidden="true" /> Share
      </button>
      <button type="button" onClick={() => onAction?.("report", vibe)} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-vibes-paper/15 text-[13px] font-semibold text-vibes-paper/80">
        <Flag className="h-4 w-4" aria-hidden="true" /> Report
      </button>
    </div>
  </div>;
}