import React from "react";
import { Image } from "@/components/ui/image";

const categoryArt = {
  all: { image: null, label: "All vibes" },
  lifestyle: { image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/d6fd73880_generated_image.png", label: "Lifestyle" },
  business: { image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/c9c57fda6_generated_image.png", label: "Business" },
  beauty: { image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/b7a3217ae_generated_image.png", label: "Beauty" },
};

export default function VibesFeedPreview({ theme = "all", onCreate }) {
  const art = categoryArt[theme] || categoryArt.all;
  return <div className="vp-demo-feed vp-demo-empty">
    {art.image ? <Image src={art.image} alt={`${art.label} category artwork`} className="vp-demo-image" fittingType="fill" focalPointX={0.5} focalPointY={0.5} /> : <span className="vp-demo-brand" aria-hidden="true" />}
    <div className="vp-demo-shade" />
    <div className="vp-demo-empty-copy">
      <p>No {art.label.toLowerCase()} vibes yet</p>
      <span>Be the first to share a {art.label.toLowerCase()} vibe.</span>
      {onCreate && <button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button>}
    </div>
  </div>;
}