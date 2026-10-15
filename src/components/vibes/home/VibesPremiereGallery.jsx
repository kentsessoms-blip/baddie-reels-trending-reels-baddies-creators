import React from "react";
import { Image } from "@/components/ui/image";

const images = [
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe707eccb_generated_ca8a608b.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/346f35dde_generated_8329c5c7.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/3035b746b_generated_e55184a5.jpg",
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a23273a51_generated_ab747df7.jpg",
];

export default function VibesPremiereGallery({ tab, onTab }) {
  return <section className="vp-section vp-gallery">
    <div className="vp-tabs" role="tablist" aria-label="Preview BaddieVibes feeds">
      <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button>
      <span>|</span>
      <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
    </div>
    <div className="vp-gallery-grid">{images.map((src) => <div className="vp-gallery-card" key={src}><Image src={src} alt="BaddieVibes creator preview" fittingType="fill" /></div>)}</div>
  </section>;
}