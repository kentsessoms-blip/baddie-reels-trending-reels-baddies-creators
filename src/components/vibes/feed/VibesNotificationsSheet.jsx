import React, { useEffect, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const copy = { follow: "started following you", like: "liked your vibe", comment: "commented on your vibe" };
export default function VibesNotificationsSheet({ open, onClose, user }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!open || !user) return;
    base44.functions.invoke("manageVibeNotifications", { action: "list" }).then((res) => setData(res.data));
  }, [open, user]);
  useEffect(() => {
    const unread = data?.items?.filter((item) => !item.read_at).map((item) => item.id) || [];
    if (open && unread.length) base44.functions.invoke("manageVibeNotifications", { action: "mark_read", ids: unread });
  }, [open, data]);
  return <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className="vf-sheet">
      <SheetTitle className="text-vibes-paper">Activity</SheetTitle>
      <SheetDescription className="mt-2 text-vibes-paper/60">New follows and engagement on your BaddieVibes.</SheetDescription>
      {!data ? <div className="grid min-h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin" /></div> : !data.items?.length ? <div className="grid min-h-40 place-items-center text-center text-sm text-vibes-paper/60"><Bell className="mb-3 h-6 w-6" />No activity yet.</div> : <div className="mt-5 space-y-2">{data.items.map((item) => <article key={item.id} className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-vibes-paper"><strong>{item.actor_name || "A Baddie"}</strong> {copy[item.type] || "interacted with your vibe"}{item.comment_preview ? <p className="mt-1 text-vibes-paper/60">“{item.comment_preview}”</p> : null}</article>)}</div>}
    </SheetContent>
  </Sheet>;
}