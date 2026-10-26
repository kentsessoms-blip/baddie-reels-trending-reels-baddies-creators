import React, { useEffect, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const copy = { follow: "started following you", like: "liked your vibe", comment: "commented on your vibe", message: "sent you a message" };
export default function VibesNotificationsSheet({ open, onClose, user, onOpenConversation }) {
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
      <SheetDescription className="mt-2 text-vibes-paper/60">New follows, engagement and messages on your BaddieVibes.</SheetDescription>
      {!data ? <div className="grid min-h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin" /></div> : !data.items?.length ? <div className="grid min-h-40 place-items-center text-center text-sm text-vibes-paper/60"><Bell className="mb-3 h-6 w-6" />No activity yet.</div> : <div className="mt-5 space-y-2">
        {data.items.map((item) => {
          const row = <><span className="block"><strong>{item.actor_name || "A Baddie"}</strong> {copy[item.type] || "interacted with your vibe"}</span>{item.comment_preview ? <span className="mt-1 block text-vibes-paper/60">“{item.comment_preview}”</span> : null}</>;
          const classes = "w-full rounded-xl border border-white/10 bg-black/20 p-3 text-left text-sm text-vibes-paper";
          // A message alert opens that conversation; the other kinds have nowhere
          // further to go, so they stay a plain row.
          return item.type === "message" && item.conversation_id && onOpenConversation
            ? <button key={item.id} type="button" onClick={() => onOpenConversation(item.conversation_id)} className={`${classes} hover:border-fuchsia-400/50 focus-visible:border-fuchsia-400/60`}>{row}</button>
            : <article key={item.id} className={classes}>{row}</article>;
        })}
      </div>}
    </SheetContent>
  </Sheet>;
}