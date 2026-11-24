import React from "react";
import { Facebook, Send } from "lucide-react";

export default function VibesSocialShareLinks({ url, title, onShare }) {
  const message = encodeURIComponent(title || "Watch this vibe on Baddie Reels");
  const sharedUrl = encodeURIComponent(url);
  return <div className="grid grid-cols-2 gap-3">
    <a className="vf-pill w-full" href={`https://www.facebook.com/sharer/sharer.php?u=${sharedUrl}`} target="_blank" rel="noreferrer" onClick={onShare}><Facebook className="h-4 w-4" />Facebook</a>
    <a className="vf-pill w-full" href={`https://twitter.com/intent/tweet?text=${message}&url=${sharedUrl}`} target="_blank" rel="noreferrer" onClick={onShare}><Send className="h-4 w-4" />X</a>
  </div>;
}