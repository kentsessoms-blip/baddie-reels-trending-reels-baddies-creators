import React, { useEffect, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Image } from "@/components/ui/image";

const copy = { follow: "started following you", like: "liked your vibe", comment: "commented on your vibe", message: "sent you a message" };
// A compact date, so an alert says when it happened without a relative-time library.
const when = (value) => {
  const date = new Date(value);
  return isNaN(date) ? "" : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
export default function VibesNotificationsSheet({ open, onClose, user, onOpenConversation, onOpenProfile }) {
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
          const row = <>
            {item.actor_photo_url
              ? <Image src={item.actor_photo_url} alt="" fittingType="fill" className="h-10 w-10 shrink-0 overflow-hidden rounded-full" />
              : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-vibes-paper/70"><Bell className="h-4 w-4" /></span>}
            <span className="min-w-0 flex-1">
              <span className="block"><strong>{item.actor_name || "A Baddie"}</strong> {copy[item.type] || "interacted with your vibe"}</span>
              {item.comment_preview ? <span className="mt-1 block text-vibes-paper/60">“{item.comment_preview}”</span> : null}
              <span className="mt-1 block text-[11px] text-vibes-paper/45">{when(item.created_date)}</span>
            </span>
          </>;
          const classes = "flex w-full items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-left text-sm text-vibes-paper";
          const tap = `${classes} hover:border-fuchsia-400/50 focus-visible:border-fuchsia-400/60`;
          // A message alert opens that conversation and a follow alert opens the
          // member who followed, so the alert leads somewhere instead of sitting
          // inert. Older rows with no handle on file stay a plain row.
          if (item.type === "message" && item.conversation_id && onOpenConversation) return <button key={item.id} type="button" onClick={() => onOpenConversation(item.conversation_id)} className={tap}>{row}</button>;
          if (item.type === "follow" && item.actor_username && onOpenProfile) return <button key={item.id} type="button" onClick={() => onOpenProfile(item.actor_username)} className={tap}>{row}</button>;
          return <article key={item.id} className={classes}>{row}</article>;
        })}
      </div>}
    </SheetContent>
  </Sheet>;
}