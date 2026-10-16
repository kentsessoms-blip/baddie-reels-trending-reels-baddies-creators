import React from "react";
import { Flag, Heart, MessageCircle, Play, Share2 } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function VibesPremiereGallery({ tab, onTab, items, onWatch, onAction }) {
  const tiles = items.slice(0, 4);
  if (!tiles.length) return null;
  return <section className="vp-section vp-gallery">
    <div className="vp-gallery-heading">
      <p>Featured Baddies</p>
      <h2>Videos to watch now</h2>
    </div>
    <div className="vp-tabs" role="tablist" aria-label="Featured BaddieVibes feeds">
      <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button>
      <span>|</span>
      <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
    </div>
    <div className="vp-gallery-grid">{tiles.map((vibe, index) => <article className="vp-gallery-card" key={vibe.id}>
      {vibe.source === "upload" && vibe.url ? <video src={vibe.url} className="vp-gallery-video" muted loop autoPlay playsInline preload="metadata" /> : <Image src={vibe.reel_thumbnail || vibe.thumbnail_url || vibe.creator?.photo_url || ""} alt={vibe.title || "BaddieVibes creator preview"} fittingType="fill" />}
      <button type="button" onClick={() => onAction('report', vibe)} aria-label={`Report ${vibe.title || 'video'}`} className="absolute right-2 top-2 z-10 inline-flex min-h-11 items-center gap-1 rounded-full border border-vibes-paper/40 bg-vibes-black/80 px-3 text-xs font-semibold text-vibes-paper"><Flag className="h-4 w-4" />Report</button>
      {vibe.creator?.location && <p className="absolute left-2 top-2 max-w-[55%] rounded-lg bg-vibes-black/80 px-2 py-1 text-[10px] text-vibes-paper">{vibe.creator.location}</p>}
      <div className="vp-gallery-actions" aria-label="Vibe actions">
        <button type="button" onClick={() => onWatch(vibe)}><Play />Watch</button>
        <button type="button" onClick={() => onAction("likes", vibe)}><Heart />Like</button>
        <button type="button" onClick={() => onAction("comments", vibe)}><MessageCircle />Comment</button>
        <button type="button" onClick={() => onAction("share", vibe)}><Share2 />Share</button>
      </div>
    </article>)}</div>
  </section>;
}