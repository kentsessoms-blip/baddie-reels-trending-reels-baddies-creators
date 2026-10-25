import React from "react";
import { CircleSlash, Clock, PenLine, Radio } from "lucide-react";
import { REEL_STATUS_LABELS } from "@/lib/reels";

// Where one vibe stands with the public BaddieVibes feed.
//
// The dashboard manager shows every state, including "Profile only" and "Not
// approved". The profile strip passes feedOnly, so the two feed states are the
// only ones ever shown there: pending review, or live on the feed.

const STATUS_STYLE = {
  draft: "border-white/15 bg-white/5 text-white/60",
  pending_review: "border-amber-400/40 bg-amber-500/15 text-amber-200",
  published: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  rejected: "border-rose-400/40 bg-rose-500/15 text-rose-200",
};

const STATUS_ICON = {
  draft: PenLine,
  pending_review: Clock,
  published: Radio,
  rejected: CircleSlash,
};

export const FEED_STATUSES = ["pending_review", "published"];

export default function VibeFeedStatusBadge({ status, feedOnly = false, className = "" }) {
  const key = FEED_STATUSES.includes(status) ? status : feedOnly ? null : STATUS_STYLE[status] ? status : "draft";
  if (!key) return null;
  const Icon = STATUS_ICON[key];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[key]} ${className}`}
    >
      <Icon className="h-3 w-3" />
      {REEL_STATUS_LABELS[key]}
    </span>
  );
}