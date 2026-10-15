import React from "react";
import { Heart, MessageCircle, Play, Share2 } from "lucide-react";
import { Image } from "@/components/ui/image";

const previewImages = [
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe707eccb_generated_ca8a608b.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/346f35dde_generated_8329c5c7.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/3035b746b_generated_e55184a5.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a23273a51_generated_ab747df7.jpg",
];

export default function VibesPremiereGallery({ tab, onTab, items, onWatch, onAction }) {
  const tiles = items.slice(0, 4);
  return <section className="vp-section vp-gallery">
    <h2 className="sr-only">Watch Short Videos, Discover Creators & Share Your Vibe</h2>
    <div className="vp-tabs" role="tablist" aria-label="Preview BaddieVibes feeds">
      <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button>
      <span>|</span>
      <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
    </div>
    <div className="vp-gallery-grid">{tiles.length ? tiles.map((vibe, index) => <article className="vp-gallery-card" key={vibe.id}>
      {vibe.source === "upload" && vibe.url ? <video src={vibe.url} className="vp-gallery-video" muted loop autoPlay playsInline preload="metadata" /> : <Image src={vibe.reel_thumbnail || vibe.thumbnail_url || vibe.creator?.photo_url || previewImages[index]} alt={vibe.title || "BaddieVibes creator preview"} fittingType="fill" />}
      {vibe.is_example && <span className="vp-example-badge">Example</span>}
      <div className="vp-gallery-actions" aria-label="Vibe actions">
        <button type="button" onClick={() => onWatch(vibe)}><Play />Watch</button>
        <button type="button" onClick={() => onAction("likes", vibe)}><Heart />Like</button>
        <button type="button" onClick={() => onAction("comments", vibe)}><MessageCircle />Comment</button>
        <button type="button" onClick={() => onAction("share", vibe)}><Share2 />Share</button>
      </div>
    </article>) : previewImages.map((src) => <div className="vp-gallery-card" key={src}><Image src={src} alt="BaddieVibes creator preview" fittingType="fill" /></div>)}</div>
  </section>;
}