import React from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CircleCheck, CircleX } from "lucide-react";
import { Image } from "@/components/ui/image";

const COPY = { follow: "started following you", like: "liked your vibe", comment: "commented on your vibe", message: "sent you a message" };
export default function VibeNotificationItem({ item, onClose, onOpenConversation, onOpenProfile }) {
  const navigate = useNavigate();
  const review = ["review_approved", "review_rejected"].includes(item.type);
  const approved = item.type === "review_approved";
  const Icon = review ? (approved ? CircleCheck : CircleX) : Bell;
  const date = new Date(item.reviewed_at || item.created_date);
  const row = <>
    {item.actor_photo_url && !review ? <Image src={item.actor_photo_url} alt="" className="h-10 w-10 shrink-0 overflow-hidden rounded-full" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-vibes-paper/10"><Icon className={review && !approved ? "h-5 w-5 text-vibes-pink" : "h-5 w-5"} aria-hidden="true" /></span>}
    <span className="min-w-0 flex-1 break-words">
      <span className="block font-semibold">{review ? `Your vibe was ${approved ? "approved" : "rejected"}` : <><strong>{item.actor_name || "A Baddie"}</strong> {COPY[item.type] || "interacted with your vibe"}</>}</span>
      {review && <span className="mt-1 block">{item.vibe_title || "Your vibe"}</span>}
      {review && item.review_note && <span className="mt-1 block text-vibes-paper/70">Review feedback: {item.review_note}</span>}
      {!review && item.comment_preview && <span className="mt-1 block text-vibes-paper/70">“{item.comment_preview}”</span>}
      {review && <span className="mt-2 block text-xs text-vibes-pink">{approved ? "View vibe" : "Open My Baddie Reels to review and edit"}</span>}
      {!Number.isNaN(date.getTime()) && <time dateTime={date.toISOString()} className="mt-1 block text-xs text-vibes-paper/60">{date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time>}
    </span>
    {!item.read_at && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-vibes-pink"><span className="sr-only">Unread</span></span>}
  </>;
  const classes = "flex w-full items-start gap-3 rounded-xl border border-vibes-paper/15 bg-vibes-paper/5 p-3 text-left text-sm text-vibes-paper";
  let open;
  if (review) open = () => { onClose(); navigate(approved ? `/vibe/${encodeURIComponent(item.vibe_id)}` : "/dashboard?tab=reels"); };
  else if (item.type === "message" && item.conversation_id && onOpenConversation) open = () => onOpenConversation(item.conversation_id);
  else if (item.type === "follow" && item.actor_username && onOpenProfile) open = () => onOpenProfile(item.actor_username);
  return open ? <button type="button" onClick={open} className={`${classes} hover:border-vibes-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-vibes-pink`}>{row}</button> : <article className={classes}>{row}</article>;
}