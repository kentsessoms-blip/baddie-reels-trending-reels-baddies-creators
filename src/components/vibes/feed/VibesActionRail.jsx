import React from "react";
import { Link } from "react-router-dom";
import { Bookmark, Check, Flag, Heart, Loader2, MessageCircle, MoreHorizontal, Play, Plus, Share2, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";
import useVibeFollow from "@/components/vibes/feed/useVibeFollow";
import useVibeSave from "@/components/vibes/feed/useVibeSave";
import useVibeLike from "@/components/vibes/feed/useVibeLike";

const count = (value) => value == null ? "—" : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
export default function VibesActionRail({ vibe, user, active, onAction }) {
  const creator = vibe.creator || {};
  const follow = useVibeFollow(creator.profile_id, user, active, creator.username ? `/profile/${encodeURIComponent(creator.username)}?follow=${encodeURIComponent(creator.profile_id || '')}` : `/vibe/${encodeURIComponent(vibe.id)}`);
  const save = useVibeSave(vibe.id, user, active);
  const like = useVibeLike(vibe.id, user, active);
  const path = creator.username ? `/${encodeURIComponent(creator.username)}` : null;
  return <aside className="vf-actions" aria-label="Vibe actions">
    <div className="relative mb-2">
      {path && <Link to={path} className="vf-avatar" aria-label={`Visit @${creator.username}`}>
        {creator.photo_url ? <Image src={creator.photo_url} alt={creator.display_name || creator.username} className="h-full w-full" fittingType="fill" /> : <UserRound className="h-6 w-6" />}
      </Link>}
      {creator.profile_id && <button type="button" onClick={follow.follow} disabled={follow.busy} aria-label={follow.following ? "Unfollow creator" : "Follow creator"} aria-pressed={follow.following} className="vf-follow-badge">
        {follow.busy ? <Loader2 className="h-3 w-3 animate-spin" /> : follow.following ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      </button>}
    </div>
    <button type="button" onClick={() => onAction("watch", vibe)} className="vf-action" aria-label="Watch vibe"><Play className="h-7 w-7 fill-current" /><span>Watch</span></button>
    <button type="button" onClick={like.toggle} disabled={like.busy} className="vf-action" aria-label={like.liked ? "Unlike vibe" : "Like vibe"} aria-pressed={like.liked}><Heart className={like.liked ? "vf-heart h-8 w-8 fill-current" : "vf-heart h-8 w-8"} /><span>{count(like.ready ? like.count : (vibe.counts?.likes ?? vibe.like_count ?? 0))}</span></button>
    <button type="button" onClick={() => onAction("comments", vibe)} className="vf-action" aria-label="Comments"><MessageCircle className="h-8 w-8" />{vibe.counts?.comments != null && <span>{count(vibe.counts.comments)}</span>}</button>
    <button type="button" onClick={save.toggle} disabled={save.busy} className="vf-action" aria-label={save.saved ? "Unsave vibe" : "Save vibe"} aria-pressed={save.saved}><Bookmark className={save.saved ? "h-8 w-8 fill-current" : "h-8 w-8"} />{save.count > 0 && <span>{count(save.count)}</span>}</button>
    <button type="button" onClick={() => onAction("share", vibe)} className="vf-action" aria-label="Share vibe"><Share2 className="h-7 w-7" /><span>Share</span></button>
    <button type="button" onClick={() => onAction("report", vibe)} className="vf-action vf-report-action" aria-label="Report vibe"><Flag className="h-6 w-6" /><span>Report</span></button>
    <button type="button" onClick={() => onAction("menu", vibe)} className="vf-action" aria-label="More actions for this vibe" aria-haspopup="dialog"><MoreHorizontal className="h-6 w-6" /><span>More</span></button>
  </aside>;
}