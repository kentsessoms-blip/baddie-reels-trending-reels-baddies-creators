import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { reelCall } from "@/lib/reels";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import MyReelsManager from "@/components/dashboard/MyReelsManager";
import VibesPremiumCard from "@/components/vibes/feed/VibesPremiumCard";
import { vibesCreatePath } from "@/lib/vibesCreateIntent";

export default function VibesCreateSheet({ open, onClose, user, initialAction = null }) {
  const access = useQuery({ queryKey: ["vibes-create-access", user?.id], queryFn: async () => {
    const result = await reelCall("getPremiumEntitlement", {});
    if (result?.error) throw new Error(result.error);
    return result;
  }, enabled: open && !!user, staleTime: 0, retry: false });
  const premium = !!access.data?.vibes_access;
  const profile = useQuery({ queryKey: ["vibes-create-profile", access.data?.profile_id], queryFn: () => base44.entities.BaddieProfile.get(access.data.profile_id), enabled: open && premium && !!access.data?.profile_id });
  const loading = !!user && (access.isPending || access.isFetching || (premium && !!access.data?.profile_id && profile.isPending));
  return <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    {/* `dark` travels with the portal: this panel renders outside .vf-shell, so
        it must carry its own token theme or every shadcn child (inputs, buttons,
        titles) resolves the light :root palette on a dark surface. */}
    <SheetContent side="bottom" className="vf-sheet vf-create-sheet dark">
      <div className="vf-create-head">
        <SheetTitle className="text-vibes-paper">{premium ? "Create a Baddie Reel" : "Post your Baddie Reels"}</SheetTitle>
        <SheetDescription className="mt-2 text-vibes-paper/70">Your BaddieLink account. Your creator profile.</SheetDescription>
      </div>
      <div className="vf-create-body">
        {loading ? <div className="flex min-h-24 items-center justify-center" role="status"><Loader2 className="h-6 w-6 animate-spin" /><span className="sr-only">Checking access</span></div>
          : access.isError || profile.isError ? <p role="alert" className="py-8 text-sm">Couldn't load your account. <button type="button" className="underline" onClick={() => { access.refetch(); if (access.data?.profile_id) profile.refetch(); }}>Try again</button></p>
          : !premium ? <VibesPremiumCard user={user} />
          : !profile.data ? <Link to={`/onboarding?returnTo=${encodeURIComponent(vibesCreatePath(initialAction))}`} className="vf-primary">Set up your creator profile</Link>
          : <MyReelsManager profile={profile.data} entitlement={access.data} initialAction={initialAction} submitUploadsToFeed />}
      </div>
    </SheetContent>
  </Sheet>;
}