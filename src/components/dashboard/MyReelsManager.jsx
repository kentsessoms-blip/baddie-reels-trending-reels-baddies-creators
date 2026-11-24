import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import useMobileRefresh from "@/hooks/useMobileRefresh";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { CalendarClock, Camera, Clock, Crown, GripVertical, Loader2, Lock, PenLine, Pin, PinOff, Send, Trash2, Undo2, Upload, VideoOff } from "lucide-react";
import VibeRecorder from "@/components/vibes/VibeRecorder";
import VibeAudienceControl from "@/components/vibes/feed/VibeAudienceControl";
import VibeSchedulePanel, { formatSchedule } from "@/components/reels/VibeSchedulePanel";
import validateVibeVideo from "@/lib/validateVibeVideo";
import ReelEditorForm from "@/components/reels/ReelEditorForm";
import VibeFeedStatusBadge from "@/components/reels/VibeFeedStatusBadge";
import { Image } from "@/components/ui/image";
import { reelCall, REEL_PLATFORM_META, reelThumbnailUrl, reelPlaceholderStyle, reelIsNative, reelMediaState } from "@/lib/reels";
import { VIBE_ACCEPT, createVibeUpload, putFileToMux, pollVibeUntilReady, deleteVibeAsset } from "@/lib/vibeUpload";

// My Baddie Reels — the member's own manager.
//
// Phase 1 is link-only: a vibe is a TikTok, Instagram Reels or YouTube Shorts
// link, and there is deliberately no upload here. Vibes appear on the member's
// profile immediately; sending one to the public /vibes feed puts it in the
// review queue first.

// The saved item's own playback state, from the same shared rule the server
// uses, so this panel never reports a video as usable when it has no playable
// source — and never hides the item, which stays here for diagnosis.
const MEDIA_SUBTITLE = {
  ready: "Video playable",
  processing: "Processing video",
  failed: "Processing failed — not playable",
  unplayable: "No playable video saved",
};

function mediaSubtitle(reel) {
  if (!reelIsNative(reel)) return REEL_PLATFORM_META[reel.reel_platform]?.label || "Vibe";
  return MEDIA_SUBTITLE[reelMediaState(reel)] || MEDIA_SUBTITLE.unplayable;
}

// What to tell a member when the server refuses a submission. Appearing in the
// in-app Baddie Reels feed and being indexed by search engines are separate
// permissions, so a refusal is always about the page's own privacy state (or the
// video) — never about a search-engine setting, and nothing here turns one on.
const RUN_REFUSAL_COPY = {
  premium_required: "Upgrade to Premium to pin a vibe to the top and take the Featured spot in the feed.",
  unsupported_reel_link: "Use a TikTok, Instagram or YouTube video link.",
  profile_not_public: "Your page has to be public (not paused or private) to be listed in the Baddie Reels feed. Your vibe stays on your profile either way.",
  profile_age_restricted: "18+ and adults-only pages are not listed in the Baddie Reels feed. Your vibe stays on your profile either way.",
};

export default function MyReelsManager({ profile, entitlement, initialAction = null, submitUploadsToFeed = false }) {
  const queryClient = useQueryClient();
  const refreshFeed = () => queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  // Planned publishes, keyed by vibe: a scheduled vibe is still an ordinary
  // draft until its own time arrives.
  const [schedules, setSchedules] = useState({});
  const [schedulingId, setSchedulingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recordingOpen, setRecordingOpen] = useState(false);
  const [uploadPrompt, setUploadPrompt] = useState(false);
  const [uploadStage, setUploadStage] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const uploadLock = useRef(false);
  const intentApplied = useRef(false);
  const uploadController = useRef(null);
  const fileInputRef = useRef(null);
  const isPremium = !!entitlement?.vibes_access;
  const vibesTrial = entitlement?.vibes_trial;

  const load = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      const rows = await base44.entities.BaddieLink.filter({ profile_id: profile.id, category: "reel" }, "order", 50);
      setReels(rows || []);
      const planned = await base44.entities.VibeSchedule
        .filter({ owner_id: profile.created_by_id, status: "scheduled" }, "publish_at", 100)
        .catch(() => []);
      const next = {};
      (planned || []).forEach((row) => { next[row.vibe_id] = row; });
      setSchedules(next);
    } finally { setLoading(false); }
  };

  useMobileRefresh(load, isPremium && !!profile?.id && !uploading && !recordingOpen && !saving);
  useEffect(() => {
    if (isPremium) load();
    else setLoading(false);
  }, [profile?.id, isPremium]);

  // Apply a mode requested by a dashboard shortcut exactly once. This only
  // expands an existing control — it never picks a file, starts the camera, or
  // posts anything on the member's behalf.
  useEffect(() => {
    if (!initialAction || intentApplied.current || !isPremium || !profile?.id) return;
    intentApplied.current = true;
    if (initialAction === "record") { setAdding(false); setRecordingOpen(true); }
    else if (initialAction === "link") { setAdding(true); }
    else if (initialAction === "upload") { setUploadPrompt(true); }
  }, [initialAction, isPremium, profile?.id]);

  // Reels are a Premium feature (owner decision): a free member gets the upsell
  // here and no manager at all. The server refuses every reel mutation from a
  // non-premium account regardless of what this screen renders.
  if (!isPremium) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">My Baddie Reels</h2>
          <p className="text-xs leading-relaxed text-white/70">Baddie Reels is a Premium feature.</p>
        </div>
        <div className="rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-4">
          <p className="flex items-center gap-1.5 text-sm font-bold text-white">
            <Lock className="h-4 w-4 text-fuchsia-300" /> Baddie Reels is a Premium feature
          </p>
          <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-white/75">
            <li>• A Baddie Reels strip on your profile, above your links</li>
            <li>• A Featured spot in the public Baddie Reels feed</li>
            <li>• Pin your best vibe to the top of your profile</li>
          </ul>
          <Link
            to="/vibes-trial"
            className="mt-3 inline-flex min-h-[42px] items-center justify-center rounded-full bg-fuchsia-500 px-5 text-xs font-bold text-white"
          >
            Claim 1 month free
          </Link>
          <p className="mt-2 text-[11px] leading-relaxed text-white/70">
            A 30-day Baddie Reels Premium trial is open while launch spots last. Prefer to go all-in? <Link to="/pricing" className="underline text-fuchsia-300">Go Premium ($10/mo)</Link>.
          </p>
        </div>
      </div>
    );
  }

  const run = async (payload, options = {}) => {
    setBusyId(payload.reel_id || "new");
    setSaving(true);
    try {
      const res = await reelCall("manageReels", payload);
      if (res?.error) throw new Error(res.error);
      refreshFeed();
      if (options.message) toast({ title: options.message });
      return res;
    } catch (e) {
      const code = e?.response?.data?.error || e?.message;
      toast({
        title: code === "premium_required" ? "Pin to top is a Premium feature" : "That didn't go through",
        description: RUN_REFUSAL_COPY[code] || "Please try again.",
        variant: "destructive",
      });
      throw e;
    } finally {
      setBusyId(null);
      setSaving(false);
    }
  };

  const handleUpload = async (file, knownDuration, meta = {}) => {
    if (!file || !profile?.id || !isPremium || uploadLock.current) return false;
    uploadLock.current = true;
    setUploading(true);
    setUploadProgress(0);
    setUploadStage("Checking video…");
    uploadController.current = new AbortController();
    let reel = null;
    try {
      await validateVibeVideo(file, knownDuration, entitlement?.plan === "vip" ? 300 : 180);
      const res = await createVibeUpload({ profileId: profile.id, file });
      if (res?.error) throw new Error(res.error);
      reel = res.reel;
      if (!res?.upload?.url || !reel?.id) throw new Error("no_upload_url");
      setReels((items) => [...items, reel]);
      setAdding(false);
      setUploadStage("Uploading video…");
      await putFileToMux(res.upload.url, file, {
        onProgress: (loaded, total) => setUploadProgress(total > 0 ? Math.round((loaded / total) * 100) : 0),
        signal: uploadController.current.signal,
      });
      setUploadStage("Processing video…");
      await pollVibeUntilReady(reel.id, {
        onUpdate: (result) => {
          if (result?.reel) setReels((items) => items.map((item) => item.id === result.reel.id ? result.reel : item));
        },
      });
      if (meta.caption || meta.theme) {
        try {
          const updated = await reelCall("manageReels", { action: "update", reel_id: reel.id, caption: meta.caption, theme: meta.theme });
          if (updated?.reel) setReels((items) => items.map((item) => item.id === updated.reel.id ? updated.reel : item));
        } catch {}
      }
      if (submitUploadsToFeed) {
        try {
          const submitted = await run({ action: "submit", reel_id: reel.id });
          if (submitted?.reel) setReels((items) => items.map((item) => item.id === submitted.reel.id ? submitted.reel : item));
          toast(submitted?.reel?.reel_status === "published"
            ? { title: "Live in Baddie Reels", description: "Your video now appears in Posts and Videos." }
            : { title: "Sent for review", description: "Your video will appear in Posts and Videos once approved." });
        } catch {
          toast({ title: "Video saved to My Vibes", description: "It isn't in the public grid yet. Use Send to Baddie Reels feed to try again." });
        }
      } else {
        toast({ title: "Posted to My Vibes", description: "Your video is ready on your profile. Submit it to the public feed for review." });
      }
      return true;
    } catch (error) {
      if (error.message === "upload_cancelled" && reel) {
        try { await deleteVibeAsset(reel.id); } catch {}
        toast({ title: "Upload cancelled" });
      } else {
        const code = error?.response?.data?.error || error?.message;
        toast({
          title: code === "premium_required" ? "Premium required" : "Video wasn't posted",
          description: code === "uploads_disabled" ? "Uploads are temporarily off." : code === "daily_limit_reached" ? "You have reached today's upload limit." : code === "duration_exceeded" ? "Videos can be up to 3 minutes." : code === "file_too_large" ? "Keep your video under 200MB." : error.message || "Please try again.",
          variant: "destructive",
        });
      }
      await load();
      return false;
    } finally {
      uploadLock.current = false;
      setUploading(false);
      setUploadStage("");
      setUploadProgress(0);
      uploadController.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const cancelUpload = () => uploadController.current?.abort();

  const addReel = async (form) => {
    const res = await run({ action: "create", profile_id: profile.id, url: form.url, title: form.title, thumbnail: form.thumbnail, caption: form.caption, theme: form.theme, order: reels.length }, { message: "Vibe added ✨" });
    if (res?.reel) setReels((items) => [...items, res.reel]);
    setAdding(false);
  };

  const saveEdit = async (reel, form) => {
    const res = await run({ action: "update", reel_id: reel.id, ...(reelIsNative(reel) ? {} : { url: form.url }), title: form.title, thumbnail: form.thumbnail, caption: form.caption, theme: form.theme }, {
      message: "Vibe updated",
    });
    if (res?.reel) setReels((items) => items.map((item) => (item.id === res.reel.id ? res.reel : item)));
    if (res?.requeued) {
      toast({ title: "Back in review", description: "The new video needs a fresh review before it returns to the Baddie Reels feed." });
    }
    setEditingId(null);
  };

  const removeReel = async (reel) => {
    if (reelIsNative(reel)) {
      setBusyId(reel.id);
      try {
        const res = await deleteVibeAsset(reel.id);
        if (res?.error) throw new Error(res.error);
        toast({ title: "Vibe removed" });
        setReels((items) => items.filter((item) => item.id !== reel.id));
        refreshFeed();
      } catch {
        toast({ title: "Couldn't remove that vibe", variant: "destructive" });
      } finally {
        setBusyId(null);
      }
      return;
    }
    await run({ action: "remove", reel_id: reel.id }, { message: "Vibe removed" });
    setReels((items) => items.filter((item) => item.id !== reel.id));
  };

  const toggleFeed = async (reel) => {
    const withdrawing = reel.reel_status === "pending_review" || reel.reel_status === "published";
    const res = await run(
      { action: withdrawing ? "unsubmit" : "submit", reel_id: reel.id },
      withdrawing ? { message: "Removed from the Baddie Reels feed" } : {}
    );
    if (res?.reel) setReels((items) => items.map((item) => (item.id === res.reel.id ? res.reel : item)));
    if (!withdrawing) {
      toast(
        res?.ai_review?.verdict === "safe"
          ? { title: "Live in the Baddie Reels feed", description: "Automatic review found nothing to flag." }
          : { title: "Sent to the Baddie Reels feed for review", description: "Anything flagged or unclear is checked by an admin." }
      );
    }
  };

  const togglePin = async (reel) => {
    const res = await run({ action: reel.reel_pinned ? "unpin" : "pin", reel_id: reel.id }, { message: reel.reel_pinned ? "Unpinned" : "Pinned to the top of your profile" });
    if (res?.reel) setReels((items) => items.map((item) => (item.id === res.reel.id ? res.reel : item)));
  };

  const saveSchedule = async (reel, publishAt) => {
    try {
      const res = await run({ action: "schedule", reel_id: reel.id, publish_at: publishAt }, { message: "Vibe scheduled" });
      if (res?.schedule) setSchedules((current) => ({ ...current, [reel.id]: res.schedule }));
      setSchedulingId(null);
    } catch {}
  };

  const cancelSchedule = async (reel) => {
    try {
      await run({ action: "unschedule", reel_id: reel.id }, { message: "Schedule cancelled" });
      setSchedules((current) => {
        const next = { ...current };
        delete next[reel.id];
        return next;
      });
      setSchedulingId(null);
    } catch {}
  };

  const onDragEnd = async ({ source, destination }) => {
    if (!destination || source.index === destination.index) return;
    const next = [...reels];
    const [moved] = next.splice(source.index, 1);
    next.splice(destination.index, 0, moved);
    setReels(next);
    await reelCall("manageReels", { action: "reorder", items: next.map((reel, index) => ({ id: reel.id, order: index })) }).catch(() => {});
  };

  return (
    <div className="space-y-5">
      {vibesTrial?.active && vibesTrial.days_left <= 3 && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
            <Clock className="h-4 w-4" /> Your free Vibes end in {vibesTrial.days_left} day{vibesTrial.days_left === 1 ? "" : "s"}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-amber-100/70">
            Keep them with Premium ($10/mo). <Link to="/dashboard?tab=pro" className="underline font-bold text-amber-200">Go Premium</Link>
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-bold text-white">My Baddie Reels</h2>
          <p className="text-xs leading-relaxed text-white/70">
            Add a TikTok, Instagram or YouTube video link. Baddie Reels show on your profile right away — send one to
            the public Baddie Reels feed and it waits for review first.
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            size="sm"
            variant="outline"
            className="min-h-11 flex-1 rounded-full border-bl-pink/40 bg-bl-panel text-bl-ivory hover:bg-bl-panel sm:flex-none"
          >
            {uploading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />} Upload video
          </Button>
          <Button onClick={() => { setRecordingOpen(true); setAdding(false); setEditingId(null); }} disabled={uploading || recordingOpen} size="sm" variant="outline" className="min-h-11 flex-1 rounded-full border-bl-pink/40 bg-bl-panel text-bl-ivory hover:bg-bl-panel sm:flex-none">
            <Camera className="h-4 w-4" /> Record video
          </Button>
          <Button onClick={() => { setAdding((open) => !open); setEditingId(null); }} disabled={uploading || recordingOpen} size="sm" className="min-h-11 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
            <PenLine className="mr-1 h-4 w-4" /> Add vibe
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={VIBE_ACCEPT}
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; setUploadPrompt(false); if (f) handleUpload(f); }}
        />
      </div>

      <p className="rounded-xl border border-white/15 bg-white/[0.06] p-3 text-[11px] leading-relaxed text-white/75">
        Add a TikTok, Instagram or YouTube video link, upload a video (MP4/MOV/WebM), or record one here. Premium videos can be up to 3 minutes, VIP videos up to 5 minutes. Submitted vibes are checked automatically first: safe ones go live in the feed, and anything flagged or unclear waits for an admin.
      </p>

      {uploadPrompt && !recordingOpen && (
        <div className="rounded-2xl border border-bl-pink/40 bg-bl-panel p-4 text-bl-ivory">
          <p className="text-sm font-bold">Upload a video</p>
          <p className="mt-1 text-[11px] leading-relaxed text-bl-ivory/75">
            MP4, MOV or WebM · up to 200MB. Nothing uploads until you choose a file. {submitUploadsToFeed ? "Once ready, your video is sent for review and appears in Posts and Videos after approval." : "Send your video to the public feed after uploading to submit it for review."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="min-h-11 rounded-full bg-bl-pink px-5 text-bl-ink">
              <Upload className="mr-1 h-4 w-4" /> Choose video
            </Button>
            <Button onClick={() => setUploadPrompt(false)} disabled={uploading} variant="outline" className="min-h-11 rounded-full border-bl-ivory/25 bg-transparent text-bl-ivory">
              Cancel
            </Button>
          </div>
        </div>
      )}

      {recordingOpen && <VibeRecorder posting={uploading} stage={uploadStage} progress={uploadProgress} onCancelUpload={cancelUpload} onClose={() => setRecordingOpen(false)} onPost={async (file, duration, meta) => { if (await handleUpload(file, duration, meta)) setRecordingOpen(false); }} />}
      {uploading && !recordingOpen && <p role="status" className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" />{uploadStage}</p>}
      {adding && <ReelEditorForm saving={saving} onSubmit={addReel} onCancel={() => setAdding(false)} submitLabel="Add vibe" />}

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-white/60" /></div>
      ) : reels.length === 0 && !adding ? (
        <p className="rounded-2xl border border-white/15 bg-white/[0.06] py-10 text-center text-sm text-white/70">
          No vibes yet. Add your first short video link to get started.
        </p>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="my-reels">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
                {reels.map((reel, index) => (
                  <Draggable key={reel.id} draggableId={reel.id} index={index}>
                    {(drag) => (
                      <div ref={drag.innerRef} {...drag.draggableProps} className="rounded-2xl border border-white/15 bg-white/[0.06]">
                        {editingId === reel.id ? (
                          <ReelEditorForm
                            initial={{ url: reel.url, title: reel.label, caption: reel.description, thumbnail: reel.reel_thumbnail, theme: reel.subtitle }} native={reelIsNative(reel)}
                            saving={saving}
                            onSubmit={(form) => saveEdit(reel, form)}
                            onCancel={() => setEditingId(null)}
                            submitLabel="Save vibe"
                          />
                        ) : (
                          <div className="flex flex-col gap-3 p-3 sm:flex-row">
                            <span {...drag.dragHandleProps} className="grid h-9 w-9 shrink-0 cursor-grab place-items-center self-start rounded-full border border-white/20 bg-white/[0.06] text-white/60 sm:mt-1 sm:h-auto sm:w-auto sm:border-0 sm:bg-transparent sm:place-items-start" aria-label="Reorder vibe">
                              <GripVertical className="h-4 w-4" />
                            </span>

                            {/* On phones the video gets its own centred preview area at a
                                usable width with the whole frame visible (object-contain,
                                letterboxed on black — never cropped or squeezed into a
                                strip). From sm up it stays the compact side thumbnail. */}
                            <span
                              className="relative mx-auto block aspect-[9/16] w-full max-w-[170px] shrink-0 overflow-hidden rounded-xl border border-white/15 bg-vibes-black sm:mx-0 sm:w-16 sm:max-w-none sm:rounded-lg"
                              style={reelThumbnailUrl(reel) ? undefined : reelPlaceholderStyle(profile?.theme_color, reel.reel_platform)}
                            >
                              {reelThumbnailUrl(reel) ? (
                                <Image src={reelThumbnailUrl(reel)} alt="" className="h-full w-full object-contain" fittingType="fit" />
                              ) : reelIsNative(reel) && reelMediaState(reel) === "processing" ? (
                                <span className="grid h-full place-items-center bg-black/40">
                                  <Loader2 className="h-4 w-4 animate-spin text-fuchsia-300" />
                                </span>
                              ) : reelIsNative(reel) ? (
                                <span className="grid h-full place-items-center bg-black/40">
                                  <VideoOff className="h-4 w-4 text-white/60" />
                                </span>
                              ) : null}
                            </span>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-white">{reel.label || "Untitled vibe"}</p>
                              <p className="mt-0.5 text-[11px] text-white/70">
                                {mediaSubtitle(reel)} · {reel.reel_tap_count || 0} tap{reel.reel_tap_count === 1 ? "" : "s"}
                                {reel.reel_pinned ? " · Pinned" : ""}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                <VibeFeedStatusBadge status={reel.reel_status} />
                                {reel.reel_status === "rejected" && reel.reel_review_note && (
                                  <span className="text-[10px] text-rose-200">{reel.reel_review_note}</span>
                                )}
                                {reel.reel_status === "pending_review" && reel.reel_ai_verdict === "review" && (
                                  // The first pass's own technical note ("frames blurry", and so on)
                                  // is for the reviewer, not the creator, so the member only reads
                                  // what is happening and never a verdict on their own video.
                                  <span className="text-[10px] text-amber-200">
                                    Waiting for a quick human check before it goes into the feed
                                  </span>
                                )}
                              </div>

                              <VibeAudienceControl vibe={reel} />
                              {schedules[reel.id] && (
                                <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
                                  <CalendarClock className="h-3.5 w-3.5" /> Publishes {formatSchedule(schedules[reel.id].publish_at)}
                                </p>
                              )}
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {/* Kept aligned with the server's own submit rule (Mux readiness for uploads) so the button never appears active for a submission the server would refuse. */}
                                <button type="button" disabled={busyId === reel.id || (reelIsNative(reel) && reel.mux_asset_state !== "ready")} onClick={() => toggleFeed(reel)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-3 text-[11px] font-bold text-white/90 transition hover:bg-white/15 disabled:opacity-60">
                                  {reel.reel_status === "published" || reel.reel_status === "pending_review" ? <><Undo2 className="h-3.5 w-3.5" /> Remove from feed</> : <><Send className="h-3.5 w-3.5" /> Send to Baddie Reels feed</>}
                                </button>

                                {isPremium ? (
                                  <button type="button" disabled={busyId === reel.id} onClick={() => togglePin(reel)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-fuchsia-400/50 px-3 text-[11px] font-bold text-fuchsia-100 transition hover:bg-fuchsia-500/15 disabled:opacity-60">
                                    {reel.reel_pinned ? <><PinOff className="h-3.5 w-3.5" /> Unpin</> : <><Pin className="h-3.5 w-3.5" /> Pin to top</>}
                                  </button>
                                ) : (
                                  <Link to="/pricing" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 text-[11px] font-bold text-fuchsia-100">
                                    <Crown className="h-3.5 w-3.5" /> Go Premium to pin
                                  </Link>
                                )}

                                {(reel.reel_status === "draft" || reel.reel_status === "rejected") && (
                                  <button type="button" disabled={busyId === reel.id} onClick={() => setSchedulingId(schedulingId === reel.id ? null : reel.id)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sky-400/40 px-3 text-[11px] font-bold text-sky-100 transition hover:bg-sky-500/15 disabled:opacity-60">
                                    <CalendarClock className="h-3.5 w-3.5" /> {schedules[reel.id] ? "Change schedule" : "Schedule"}
                                  </button>
                                )}
                                <button type="button" onClick={() => { setEditingId(reel.id); setAdding(false); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-3 text-[11px] font-bold text-white/90 transition hover:bg-white/15">
                                  <PenLine className="h-3.5 w-3.5" /> Edit
                                </button>
                                <button type="button" disabled={busyId === reel.id} onClick={() => removeReel(reel)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rose-400/40 px-3 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500/15 disabled:opacity-60">
                                  <Trash2 className="h-3.5 w-3.5" /> Remove
                                </button>
                              </div>
                              {schedulingId === reel.id && (
                                <VibeSchedulePanel
                                  initialValue={schedules[reel.id]?.publish_at || ""}
                                  saving={saving}
                                  onSave={(publishAt) => saveSchedule(reel, publishAt)}
                                  onCancelSchedule={schedules[reel.id] ? () => cancelSchedule(reel) : null}
                                  onClose={() => setSchedulingId(null)}
                                />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
}