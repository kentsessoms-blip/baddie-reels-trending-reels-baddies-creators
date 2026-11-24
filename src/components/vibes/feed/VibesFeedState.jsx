import React from "react";
import { Loader2, Plus, RefreshCw } from "lucide-react";

export default function VibesFeedState({ loading, error, restricted, trending, onRetry, onCreate, search }) {
  if (loading) return <div className="vf-state" role="status"><Loader2 className="h-6 w-6 animate-spin text-vibes-paper/60" /><span className="sr-only">Loading Baddie Reels</span></div>;
  if (error) return <div className="vf-state" role="alert"><p className="text-lg font-bold">Couldn't load Baddie Reels.</p><button type="button" onClick={onRetry} className="vf-pill mt-4"><RefreshCw className="h-4 w-4" />Try again</button></div>;
  if (restricted) return <div className="vf-state"><p className="font-vibes-display text-3xl">Baddie Reels</p><p className="mt-3 text-sm text-vibes-paper/60">The public feed isn't available yet.</p></div>;
  if (search) return <div className="vf-state"><p className="max-w-xs font-vibes-display text-3xl leading-tight">No results for "{search}".</p><p className="mt-3 text-sm text-vibes-paper/60">Try a different creator, caption or #hashtag.</p></div>;
  return <div className="vf-state"><p className="max-w-xs font-vibes-display text-3xl leading-tight">{trending ? "No trending vibes yet." : "No vibes yet. Be the first."}</p><button type="button" onClick={onCreate} className="vf-create mt-7" aria-label="Post your first Baddie Reel"><Plus className="h-7 w-7" /></button></div>;
}