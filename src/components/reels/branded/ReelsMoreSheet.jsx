import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Ban, Copyright, EyeOff, Flag, Loader2, ThumbsDown } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { base44 } from "@/api/base44Client";
import { reelCall } from "@/lib/reels";
import { toast } from "@/components/ui/use-toast";

const REPORT_REASONS = [
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "spam", label: "Spam or a scam" },
  { value: "other", label: "Something else" },
];

// Everything a viewer can do about a reel or its creator, in one place:
// tune the feed, report the reel, start a copyright/takedown report, or block
// the creator. Each action calls the existing server function that owns it.
export default function ReelsMoreSheet({ vibe, user, onClose, elevated = false }) {
  const queryClient = useQueryClient();
  const [view, setView] = useState("menu");
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const creator = vibe?.creator || {};
  const handle = creator.username ? `@${creator.username}` : "this creator";

  const requireUser = () => {
    if (user) return true;
    base44.auth.redirectToLogin("/reels");
    return false;
  };

  const tune = async (payload, done) => {
    if (!requireUser()) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("manageFeedPreferences", payload);
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      toast(done);
      onClose();
    } catch {
      toast({ title: "That didn't work", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const blockCreator = async () => {
    if (!requireUser()) return;
    if (!creator.profile_id) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("toggleUserBlock", { action: "block", profile_id: creator.profile_id });
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      toast({ title: `Blocked ${handle}`, description: "Their reels no longer appear for you." });
      onClose();
    } catch {
      toast({ title: "That didn't work", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const submitReport = async (event, presetReason) => {
    event.preventDefault();
    const finalReason = presetReason || reason;
    if (!finalReason || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await reelCall("reportVibe", { vibe_id: vibe.id, reason: finalReason, detail });
      if (res?.error) throw new Error(res.error);
      setView("done");
    } catch {
      setError("Your report couldn't be submitted. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open onOpenChange={(next) => { if (!next) onClose(); }}>
      <SheetContent side="bottom" className={`br-sheet dark${elevated ? " !z-[95]" : ""}`}>
        {view === "menu" && (
          <>
            <SheetTitle className="br-sheet-title">Reel options</SheetTitle>
            <SheetDescription className="br-sheet-sub">Posted by {handle} on Baddie Reels</SheetDescription>
            <div className="br-sheet-list">
              {creator.username && (
                <Link to={`/${encodeURIComponent(creator.username)}`} className="br-sheet-item" onClick={onClose}>
                  <EyeOff size={16} aria-hidden="true" /> Open {handle}'s BaddiePage
                </Link>
              )}
              <button
                type="button"
                className="br-sheet-item"
                disabled={busy}
                onClick={() => tune({ action: "not_interested", vibe_id: vibe.id }, { title: "Noted", description: "You'll see fewer reels like this one." })}
              >
                <ThumbsDown size={16} aria-hidden="true" /> Not interested in this reel
              </button>
              {creator.profile_id && (
                <button
                  type="button"
                  className="br-sheet-item"
                  disabled={busy}
                  onClick={() => tune({ action: "hide_creator", profile_id: creator.profile_id }, { title: `Fewer reels from ${handle}` })}
                >
                  <EyeOff size={16} aria-hidden="true" /> See fewer reels from {handle}
                </button>
              )}
              <button type="button" className="br-sheet-item" onClick={() => { setView("report"); setReason(""); setDetail(""); setError(""); }}>
                <Flag size={16} aria-hidden="true" /> Report this reel
              </button>
              <button type="button" className="br-sheet-item" onClick={() => { setView("copyright"); setDetail(""); setError(""); }}>
                <Copyright size={16} aria-hidden="true" /> Copyright or takedown request
              </button>
              {creator.profile_id && (
                <button type="button" className="br-sheet-item br-sheet-item-danger" disabled={busy} onClick={blockCreator}>
                  {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Ban size={16} aria-hidden="true" />} Block {handle}
                </button>
              )}
            </div>
            <p className="br-sheet-note">
              Reports and takedown requests go to the moderation team and are never shown publicly. Blocking hides a creator's reels from you only.
            </p>
          </>
        )}

        {view === "report" && (
          <form onSubmit={(event) => submitReport(event)}>
            <SheetTitle className="br-sheet-title">Report this reel</SheetTitle>
            <SheetDescription className="br-sheet-sub">Tell us what's wrong. Our team reviews every report.</SheetDescription>
            <div className="br-reasons" role="radiogroup" aria-label="Report reason">
              {REPORT_REASONS.map((item) => (
                <label key={item.value} className="br-reason">
                  <input type="radio" name="reel-report-reason" value={item.value} checked={reason === item.value} onChange={() => setReason(item.value)} />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
            <div className="br-field">
              <label className="br-field-label" htmlFor="reel-report-detail">Details (optional)</label>
              <textarea
                id="reel-report-detail"
                className="br-textarea"
                maxLength={500}
                value={detail}
                onChange={(event) => setDetail(event.target.value)}
                placeholder="Anything that helps us review this reel"
              />
            </div>
            {error && <p className="br-sheet-error" role="alert">{error}</p>}
            <button type="submit" className="br-submit" disabled={!reason || busy}>
              {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Flag size={15} aria-hidden="true" />} Submit report
            </button>
            <button type="button" className="br-sheet-item" style={{ marginTop: 10, width: "100%", justifyContent: "center" }} onClick={() => setView("menu")}>Back</button>
          </form>
        )}

        {view === "copyright" && (
          <form onSubmit={(event) => submitReport(event, "copyright")}>
            <SheetTitle className="br-sheet-title">Copyright or takedown</SheetTitle>
            <SheetDescription className="br-sheet-sub">
              Use this if this reel uses your work without permission or shows you without consent.
            </SheetDescription>
            <div className="br-field">
              <label className="br-field-label" htmlFor="reel-copyright-detail">What is the issue?</label>
              <textarea
                id="reel-copyright-detail"
                className="br-textarea"
                maxLength={500}
                value={detail}
                onChange={(event) => setDetail(event.target.value)}
                placeholder="Describe the work, and where it appears in this reel"
                required
              />
            </div>
            <p className="br-sheet-note">
              Sending this files a copyright report with the moderation team. You can also read our{" "}
              <Link to="/terms-of-use" className="underline" onClick={onClose}>Terms of Use</Link>.
            </p>
            {error && <p className="br-sheet-error" role="alert">{error}</p>}
            <button type="submit" className="br-submit" disabled={!detail.trim() || busy}>
              {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Copyright size={15} aria-hidden="true" />} Send takedown request
            </button>
            <button type="button" className="br-sheet-item" style={{ marginTop: 10, width: "100%", justifyContent: "center" }} onClick={() => setView("menu")}>Back</button>
          </form>
        )}

        {view === "done" && (
          <div className="br-sheet-done">
            <Flag size={22} aria-hidden="true" />
            <SheetTitle className="br-sheet-title">Thank you</SheetTitle>
            <p>Our moderation team will review this reel. We don't share the outcome of individual reports.</p>
            <button type="button" className="br-submit" onClick={onClose}>Close</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}