import React from "react";
import { Facebook, Send, Share2 } from "lucide-react";

export default function ProfileSocialShareBar({ profile, url }) {
  const sharedUrl = encodeURIComponent(url);
  const message = encodeURIComponent(`Check out ${profile.display_name}'s BaddieLink`);
  const nativeShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: profile.display_name, text: `Check out ${profile.display_name}'s BaddieLink`, url }); }
      catch { /* Closing the native share panel is not an error. */ }
    }
  };

  return <nav aria-label="Share this profile" className="mt-4 flex flex-wrap items-center gap-2">
    <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">Share</span>
    <a href={`https://www.facebook.com/sharer/sharer.php?u=${sharedUrl}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20" aria-label="Share on Facebook"><Facebook className="h-3.5 w-3.5" /> Facebook</a>
    <a href={`https://twitter.com/intent/tweet?text=${message}&url=${sharedUrl}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20" aria-label="Share on X"><Send className="h-3.5 w-3.5" /> X</a>
    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${sharedUrl}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20" aria-label="Share on LinkedIn">in</a>
    {navigator.share && <button type="button" onClick={nativeShare} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20"><Share2 className="h-3.5 w-3.5" /> More</button>}
  </nav>;
}