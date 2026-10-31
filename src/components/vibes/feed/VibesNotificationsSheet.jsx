import React, { useEffect } from "react";
import { Bell, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import useVibeNotifications from "@/components/notifications/useVibeNotifications";
import VibeNotificationItem from "@/components/notifications/VibeNotificationItem";

export default function VibesNotificationsSheet({ open, onClose, user, onOpenConversation, onOpenProfile }) {
  const notices = useVibeNotifications(user, open);
  const { items, markRead } = notices;
  useEffect(() => {
    const ids = items.filter((item) => !item.read_at).map((item) => item.id).slice(0, 50);
    if (open && ids.length && !markRead.isPending && !markRead.isError) markRead.mutate(ids);
  }, [open, notices.data, markRead.isPending, markRead.isError]);
  return <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl border-vibes-paper/15 bg-vibes-surface px-4 pt-6 pb-[calc(24px+env(safe-area-inset-bottom))] text-vibes-paper sm:mx-auto sm:max-w-[560px]">
      <SheetTitle className="pr-8 text-vibes-paper">Notifications</SheetTitle>
      <SheetDescription className="mt-2 text-vibes-paper/70">Vibe review decisions, follows, engagement and messages.</SheetDescription>
      {!user ? <p className="py-8">Sign in to see your notifications.</p> : notices.isLoading ? <div role="status" className="grid min-h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin" /><span className="sr-only">Loading notifications</span></div> : notices.isError ? <div role="alert" className="py-8"><p>Couldn’t load notifications.</p><button type="button" className="mt-3 underline" onClick={() => notices.refetch()}>Try again</button></div> : !items.length ? <div className="grid min-h-40 place-items-center text-center text-sm text-vibes-paper/70"><Bell className="h-6 w-6" /><p>No notifications yet. Review decisions will appear here.</p></div> : <div className="mt-5 space-y-2">
        {items.map((item) => <VibeNotificationItem key={item.id} item={item} onClose={onClose} onOpenConversation={onOpenConversation} onOpenProfile={onOpenProfile} />)}
        {markRead.isError && <p role="alert" className="py-2 text-sm">Couldn’t mark notifications as read. <button type="button" className="underline" onClick={() => markRead.reset()}>Retry</button></p>}
        {notices.hasNextPage && <button type="button" disabled={notices.isFetchingNextPage} onClick={() => notices.fetchNextPage()} className="min-h-11 w-full rounded-xl border border-vibes-paper/20 p-3 text-sm disabled:opacity-50">{notices.isFetchingNextPage ? "Loading…" : "Load older notifications"}</button>}
      </div>}
    </SheetContent>
  </Sheet>;
}