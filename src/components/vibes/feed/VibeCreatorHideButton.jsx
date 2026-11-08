import React, { useState } from "react";
import { EyeOff, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

// "See fewer vibes like this" — the quickest way to hide a creator, right where
// the viewer noticed them. The choice is stored with the rest of their feed
// preferences and can be undone there.
export default function VibeCreatorHideButton({ vibe, user, onDone }) {
  const [busy, setBusy] = useState(false);
  const profileId = vibe?.creator?.profile_id;
  const username = vibe?.creator?.username;
  if (!profileId) return null;

  const hide = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("manageFeedPreferences", {
        action: "hide_creator",
        profile_id: profileId,
      });
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      toast({
        title: username ? `Fewer vibes from @${username}` : "Fewer vibes like this",
        description: "You can change this any time in Feed preferences.",
      });
      onDone?.();
    } catch {
      toast({ title: "That didn't work", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return <button
    type="button"
    onClick={hide}
    disabled={busy}
    className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-vibes-paper/20 px-4 text-xs font-semibold text-vibes-paper/70 transition hover:text-vibes-paper disabled:opacity-60"
  >
    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
    See fewer vibes like this
  </button>;
}