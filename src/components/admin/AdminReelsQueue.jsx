import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, Trash2, XCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, REEL_PLATFORM_META, reelThumbnailUrl } from "@/lib/reels";

// Admin moderation queue for vibes submitted to the public /vibes feed.
// The automated first pass only approves the clearly safe submissions; anything
// it flags, cannot judge or cannot read arrives here, and a human decides it.
// Each decision is written to the Baddie Reels moderation log server-side.

const TABS = [
  { id: "pending", label: "Pending Review" },
  { id: "published", label: "Live in feed" },
  { id: "rejected", label: "Rejected" },
];

// What a stored entry's own state says about an upload. Reported as it is: a
// video the provider has not finished yet is pending, not broken, and it never
// has to be uploaded again to be approved.
const UPLOAD_STATE = {
  ready: "Ready to play",
  processing: "Still processing at the video provider",
  failed: "Processing failed at the video provider",
  unplayable: "No playable video stored on this record",
};

// What actually stopped an action, in a moderator's words. A bare error code
// left the reviewer guessing whether the video, the link or the record was at
// fault.
const ACTION_ERRORS = {
  unsupported_reel_link:
    "That vibe's link is not a supported TikTok, Instagram or YouTube video, so it can't be published to the feed.",
  video_not_ready:
    "This uploaded video isn't playable yet — the video provider hasn't finished with it. Nothing needs to be uploaded again; approve it as soon as it's ready.",
  not_found: "That vibe could no longer be found. Refresh the queue.",
  forbidden: "Your account doesn't have permission to review vibes.",
};

export default function AdminReelsQueue() {
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [reasons, setReasons] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reelCall("adminReels", { action: "list" });
      if (data?.error) setError(data.error);
      setQueue(data || { pending: [], published: [], rejected: [] });
    } catch {
      setError("The Baddie Reels queue couldn't load.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (action, reel) => {
    setBusyId(reel.id);
    setError(null);
    try {
      const res = await reelCall("adminReels", { action, reel_id: reel.id, reason: reasons[reel.id] || "" });
      if (res?.error) setError(ACTION_ERRORS[res.error] || res.error);
      await load();
    } catch (e) {
      const code = e?.response?.data?.error;
      setError(ACTION_ERRORS[code] || "That action failed.");
    }
    setBusyId(null);
  };

  const rows = queue?.[tab] || [];

  const reelRow = (reel, actions) => (
    <li key={reel.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex flex-wrap items-start gap-3">
        <span
          className="relative block aspect-[9/16] w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/40"
        >
          {reelThumbnailUrl(reel) ? (
            <Image src={reelThumbnailUrl(reel)} alt="" className="h-full w-full object-cover" fittingType="fill" />
          ) : (
            <span className="grid h-full w-full place-items-center text-[9px] font-bold uppercase text-white/45">
              {REEL_PLATFORM_META[reel.platform]?.label || "Vibe"}
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white/90">{reel.title}</p>
          <p className="mt-0.5 text-[11px] text-white/50">
            @{reel.creator?.username || "unknown"} · {reel.platform_label}
            {reel.creator?.profile_visibility && reel.creator.profile_visibility !== "public" && (
              <span className="ml-1 text-amber-300">· profile {reel.creator.profile_visibility}</span>
            )}
          </p>
          <p className="mt-0.5 text-[11px] text-white/40">
            {reel.submitted_at ? `Submitted ${new Date(reel.submitted_at).toLocaleDateString()}` : `Added ${new Date(reel.created_date).toLocaleDateString()}`}
            {reel.tap_count ? ` · ${reel.tap_count} taps` : ""}
          </p>
          {reel.review_note && <p className="mt-0.5 text-[11px] text-white/45">Note: {reel.review_note}</p>}
          {reel.status === "pending_review" && reel.ai_held && (
            <p className="mt-1.5 rounded-lg border border-amber-400/25 bg-amber-500/10 px-2 py-1 text-[11px] leading-relaxed text-amber-100">
              <span className="font-bold">Held by automatic review</span>
              {reel.ai_reason ? ` — ${reel.ai_reason}` : ""}
              {reel.ai_categories?.length ? ` · flagged: ${reel.ai_categories.join(", ")}` : ""}
            </p>
          )}
          {reel.status === "pending_review" && reel.ai_verdict === "unavailable" && (
            <p className="mt-1.5 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] leading-relaxed text-white/70">
              Could not be reviewed automatically — needs a person.
              {reel.ai_reason ? ` ${reel.ai_reason}` : ""}
            </p>
          )}
          {reel.source === "upload" ? (
            <p className="mt-1 text-[11px] font-semibold text-fuchsia-200">
              Baddie Reels upload · {UPLOAD_STATE[reel.media_state] || "State unavailable"}
            </p>
          ) : reel.url ? (
            <a href={reel.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300 hover:underline">
              Watch on {reel.platform_label} <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}
        </div>
      </div>

      <input
        value={reasons[reel.id] || ""}
        onChange={(e) => setReasons((r) => ({ ...r, [reel.id]: e.target.value }))}
        placeholder="Moderator note / reason (recorded)"
        className="mt-3 min-h-[38px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35 focus:border-fuchsia-400/60 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.action}
            type="button"
            disabled={busyId === reel.id}
            onClick={() => act(a.action, reel)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold disabled:opacity-50 ${a.style}`}
          >
            <a.Icon className="h-3.5 w-3.5" /> {a.label}
          </button>
        ))}
      </div>
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-bold">Baddie Reels feed</h3>
          <p className="text-xs text-white/50">Vibes members submitted to the public Baddie Reels feed. Clearly safe vibes are published automatically; everything held here was flagged, unclear or unscreenable, and your decision is what publishes or rejects it.</p>
        </div>
        <button type="button" onClick={load} className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-semibold text-white/75">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${tab === t.id ? "border border-fuchsia-500/30 bg-fuchsia-500/20 text-fuchsia-200" : "text-white/50 hover:text-white"}`}
          >
            {t.label}
            {queue?.[t.id]?.length ? ` (${queue[t.id].length})` : ""}
          </button>
        ))}
      </div>

      {error && <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">{error}</p>}

      {loading && !queue ? (
        <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/50">
          {tab === "pending" ? "Nothing waiting for review." : tab === "published" ? "No vibes are live in the feed yet." : "No rejected vibes."}
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((reel) =>
            tab === "pending"
              ? reelRow(reel, [
                { action: "approve", label: "Approve & publish", Icon: CheckCircle2, style: "bg-emerald-500 text-white" },
                { action: "reject", label: "Reject", Icon: XCircle, style: "border border-rose-400/40 text-rose-200" },
              ])
              : tab === "published"
                ? reelRow(reel, [
                  { action: "remove", label: "Remove from feed", Icon: Trash2, style: "border border-rose-400/40 text-rose-200" },
                ])
                : reelRow(reel, [
                  { action: "approve", label: "Approve & publish", Icon: CheckCircle2, style: "bg-emerald-500 text-white" },
                ])
          )}
        </ul>
      )}
    </div>
  );
}