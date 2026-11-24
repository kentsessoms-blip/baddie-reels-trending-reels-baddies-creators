import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import VibesSocialShareLinks from "@/components/vibes/feed/VibesSocialShareLinks";
import { recordVibeShare, reelShareUrl } from "@/lib/reels";

export default function VibesShareControls({ vibe }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const url = reelShareUrl(vibe);
  // Shares made from this sheet count too — the tally must not depend on which
  // share control the viewer happened to use.
  const tally = () => { recordVibeShare(vibe, "action_sheet").catch(() => {}); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setError(""); tally(); }
    catch { setError("Select and copy the link below."); }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title: "Baddie Reels", text: vibe.title || "Watch this vibe", url }); tally(); }
    catch (e) { if (e.name !== "AbortError") setError("Sharing isn't available. Copy the link instead."); }
  };
  return <div className="mt-6 space-y-3">
    <button type="button" className="vf-primary w-full" onClick={share}><Share2 className="h-4 w-4" />Share vibe</button>
    <button type="button" className="vf-pill w-full" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Link copied" : "Copy link"}</button>
    <VibesSocialShareLinks url={url} title={vibe.title} onShare={tally} />
    <input readOnly value={url} aria-label="Vibe link" onFocus={(event) => event.target.select()} className="w-full rounded-xl border border-vibes-paper/15 bg-vibes-black p-3 text-xs text-vibes-paper/60" />
    {error && <p role="status" className="text-xs text-vibes-paper/60">{error}</p>}
  </div>;
}