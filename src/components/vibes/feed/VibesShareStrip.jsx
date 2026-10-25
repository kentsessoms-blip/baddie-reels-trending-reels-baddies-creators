import React, { useState } from "react";
import { Check, Facebook, Instagram, Link2, Music2, Send, Share2 } from "lucide-react";
import { reelShareUrl } from "@/lib/reels";

// Instagram and TikTok have no web composer that can prefill a post, so those
// two copy the vibe link and open the app's own site — they never claim to post
// on the creator's behalf. Facebook and X open a real share intent.
const SOCIAL_TARGETS = [
  { key: "instagram", label: "Instagram", Icon: Instagram, hint: "Copies your vibe link, then opens Instagram", app_url: "https://www.instagram.com/" },
  { key: "tiktok", label: "TikTok", Icon: Music2, hint: "Copies your vibe link, then opens TikTok", app_url: "https://www.tiktok.com/upload" },
  { key: "facebook", label: "Facebook", Icon: Facebook, hint: "Share on Facebook", href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  { key: "x", label: "X", Icon: Send, hint: "Share on X", href: (url, title) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(title || "Watch this vibe on BaddieVibes")}&url=${encodeURIComponent(url)}` },
];

export default function VibesShareStrip({ vibe, className = "" }) {
  const [state, setState] = useState("");
  const [error, setError] = useState("");
  const url = reelShareUrl(vibe);
  if (!url) return null;
  const title = vibe.caption || vibe.title;
  const canNativeShare = typeof navigator !== "undefined" && !!navigator.share;
  const flash = (key) => {
    setState(key);
    window.setTimeout(() => setState((current) => (current === key ? "" : current)), 2000);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setError(""); return true; }
    catch { setError("Copying isn't available here — open the vibe and copy the address."); return false; }
  };
  const copyLink = async () => { if (await copy()) flash("copy"); };
  const nativeShare = async () => {
    if (!canNativeShare) return copyLink();
    try { await navigator.share({ title: "BaddieVibes", text: title || "Watch this vibe", url }); setError(""); }
    catch (e) { if (e.name !== "AbortError") setError("Sharing isn't available. Copy the link instead."); }
  };
  const copyThenOpen = async (target) => {
    if (!(await copy())) return;
    flash(target.key);
    window.open(target.app_url, "_blank", "noopener");
  };
  const label = (key, fallback) => (state === key ? "Copied" : fallback);
  return <div className={`vf-share-strip ${className}`.trim()} aria-label="Share this vibe">
    {canNativeShare && <button type="button" className="vf-share-btn" onClick={nativeShare} aria-label="Share vibe"><Share2 /><span>Share</span></button>}
    <button type="button" className="vf-share-btn" onClick={copyLink} aria-label="Copy vibe link">{state === "copy" ? <Check /> : <Link2 />}<span>{label("copy", "Copy")}</span></button>
    {SOCIAL_TARGETS.map((target) => target.href
      ? <a key={target.key} className="vf-share-btn" href={target.href(url, title)} target="_blank" rel="noreferrer" title={target.hint} aria-label={`Share on ${target.label}`}><target.Icon /><span>{target.label}</span></a>
      : <button key={target.key} type="button" className="vf-share-btn" onClick={() => copyThenOpen(target)} title={target.hint} aria-label={`${target.label}: ${target.hint}`}>{state === target.key ? <Check /> : <target.Icon />}<span>{label(target.key, target.label)}</span></button>)}
    {error && <p role="status" className="vf-share-status">{error}</p>}
  </div>;
}