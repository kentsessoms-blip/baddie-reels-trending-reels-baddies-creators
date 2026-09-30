import React from "react";
import { Heart, MessageCircle, Bookmark, Share2, Flag } from "lucide-react";
import { formatCount } from "@/lib/shorts";

// Interaction rail. Like/save are real backend toggles that come back with
// authoritative counts; nothing is optimistically faked.
export default function ShortActionRail({ short, viewer, onToggle, onComment, onShare, onReport }) {
  const counts = short.counts || {};
  const rail = (label, Icon, onClick, active, count, danger) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active || undefined}
      className={`shorts-rail-btn ${active ? "shorts-rail-btn-active" : ""} ${danger ? "text-white/80" : ""}`}
    >
      <Icon className={`h-5 w-5 ${active ? "fill-current" : ""}`} />
      {count !== undefined && <span className="text-[10px] font-bold leading-none">{formatCount(count)}</span>}
    </button>
  );

  return (
    <div className="flex flex-col items-center gap-3.5">
      {rail("Like", Heart, () => onToggle("like"), viewer?.liked, counts.likes)}
      {rail("Comments", MessageCircle, onComment, false, counts.comments)}
      {rail("Save", Bookmark, () => onToggle("save"), viewer?.saved, counts.saves)}
      {rail("Share", Share2, onShare, false, counts.shares)}
      {rail("Report", Flag, onReport, false, undefined, true)}
    </div>
  );
}