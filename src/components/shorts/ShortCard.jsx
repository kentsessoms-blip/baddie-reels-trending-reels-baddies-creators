import React, { useState } from "react";
import { useAuth } from '@/lib/AuthContext';
import { Link } from "react-router-dom";
import { BadgeCheck, UserPlus, UserCheck, ChevronDown } from "lucide-react";
import ShortVideoPlayer from "@/components/shorts/ShortVideoPlayer";
import ShortActionRail from "@/components/shorts/ShortActionRail";
import CommentsSheet from "@/components/shorts/CommentsSheet";
import ShareSheet from "@/components/shorts/ShareSheet";
import ReportSheet from "@/components/shorts/ReportSheet";
import { base44 } from "@/api/base44Client";
import { shortsCall, deviceType } from "@/lib/shorts";

// One Short: video, creator attribution, interactions and safety actions.
// Like/save/report/share all go through the backend and report real results.
export default function ShortCard({
  short,
  index,
  activeIndex,
  backgrounded,
  muted,
  onToggleSound,
  onEvents,
  onFollowChange,
  standalone,
}) {
  const [counts, setCounts] = useState(short.counts || {});
  const [viewer, setViewer] = useState(short.viewer || { liked: false, saved: false, following: false });
  const [expanded, setExpanded] = useState(false);
  const { user } = useAuth();
  const [sheet, setSheet] = useState(() => standalone && new URLSearchParams(window.location.search).get('comment') === '1' ? 'comments' : null);
  const [followBusy, setFollowBusy] = useState(false);

  const shouldLoad = standalone || Math.abs(index - activeIndex) <= 1;
  const shouldPlay = standalone || (index === activeIndex && !backgrounded);

  const toggle = async (type) => {
    try {
      const data = await shortsCall("recordShortEvent", {
        short_id: short.id,
        events: [{ type }],
        surface: standalone ? "detail" : "for_you",
        device_type: deviceType(),
      });
      if (data?.counts) setCounts((c) => ({ ...c, ...data.counts }));
      if (data?.viewer) setViewer((v) => ({ ...v, ...data.viewer }));
    } catch {
      // A failed toggle leaves the last authoritative state in place.
    }
  };

  const follow = async () => {
    if (!short.creator?.profile_id || followBusy) return;
    if (!user) {
      const to = `/profile/${encodeURIComponent(short.creator.username)}?follow=${encodeURIComponent(short.creator.profile_id)}`;
      window.location.assign(`/login?returnTo=${encodeURIComponent(to)}`);
      return;
    }
    setFollowBusy(true);
    try {
      const { data: res } = await base44.functions.invoke("toggleFollow", { profile_id: short.creator.profile_id });
      const following = !!res?.following;
      setViewer((v) => ({ ...v, following }));
      onFollowChange?.(short.creator.user_id, following);
      if (following) {
        await shortsCall("recordShortEvent", {
          short_id: short.id,
          events: [{ type: "follow_after_view" }],
          surface: "for_you",
          device_type: deviceType(),
        });
      }
    } catch {
      // stays unfollowed; the button remains actionable
    } finally {
      setFollowBusy(false);
    }
  };

  const username = short.creator?.username;

  return (
    <section
      data-short-item
      data-index={index}
      className="shorts-item"
      aria-label={short.caption || "Baddie Reel"}
    >
      <ShortVideoPlayer
        short={short}
        shouldLoad={shouldLoad}
        shouldPlay={shouldPlay}
        muted={muted}
        onToggleSound={onToggleSound}
        onEvents={onEvents}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-6 pt-16">
        <div className="pointer-events-auto max-w-[75%]">
          {username ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/${username}`} className="text-sm font-bold text-white hover:text-fuchsia-300">
                @{username}
              </Link>
              {short.creator?.verified && <BadgeCheck className="h-4 w-4 text-fuchsia-300" aria-label="Verified" />}
              {!viewer.is_own && short.creator?.profile_id && (
                <button
                  type="button"
                  onClick={follow}
                  disabled={followBusy}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-60 ${
                    viewer.following
                      ? "border border-fuchsia-400/50 bg-black/40 text-fuchsia-200"
                      : "bg-fuchsia-500 text-white hover:bg-fuchsia-400"
                  }`}
                >
                  {viewer.following ? <UserCheck className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                  {viewer.following ? "Following" : "Follow"}
                </button>
              )}
              {short.creator?.profile_gated && (
                <span className="rounded-full bg-black/40 px-2 py-1 text-[10px] font-semibold text-white/60">Private profile</span>
              )}
            </div>
          ) : null}

          {short.caption ? (
            <p className={`mt-2 text-[13px] leading-snug text-white/90 ${expanded ? "" : "line-clamp-2"}`}>{short.caption}</p>
          ) : null}

          {!!short.hashtags?.length && (
            <p className="mt-1 text-[12px] font-semibold text-fuchsia-200/90">
              {short.hashtags.slice(0, 6).map((tag) => `#${tag}`).join(" ")}
            </p>
          )}

          {short.location_label ? (
            <p className="mt-1 text-[11px] text-white/60">{short.location_label}</p>
          ) : null}

          {short.caption && short.caption.length > 90 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-white/60 hover:text-white"
            >
              {expanded ? "Show less" : "More"} <ChevronDown className={`h-3 w-3 ${expanded ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
      </div>

      <div className="absolute bottom-24 right-2 z-20">
        <ShortActionRail
          short={{ ...short, counts }}
          viewer={viewer}
          onToggle={toggle}
          onComment={() => user ? setSheet('comments') : window.location.assign(`/login?returnTo=${encodeURIComponent(`/short/${encodeURIComponent(short.short_code)}?comment=1`)}`)}
          onShare={() => setSheet("share")}
          onReport={() => setSheet("report")}
        />
      </div>

      <CommentsSheet
        short={short}
        open={sheet === "comments"}
        onClose={() => setSheet(null)}
        onCountChange={(n) => setCounts((c) => ({ ...c, comments: n }))}
      />
      <ShareSheet short={short} open={sheet === "share"} onClose={() => setSheet(null)} onShared={() => toggle("share")} />
      <ReportSheet short={short} open={sheet === "report"} onClose={() => setSheet(null)} />
    </section>
  );
}