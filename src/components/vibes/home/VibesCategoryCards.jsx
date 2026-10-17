import React from "react";
import { Image } from "@/components/ui/image";

const categories = [
  { key: "all", label: "All vibes", image: null, alt: "All BaddieVibes categories" },
  { key: "lifestyle", label: "Lifestyle", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/d6fd73880_generated_image.png", alt: "Lifestyle category artwork, rooftop scene" },
  { key: "business", label: "Business", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/c9c57fda6_generated_image.png", alt: "Business category artwork, entrepreneur workspace" },
  { key: "beauty", label: "Beauty", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/b7a3217ae_generated_image.png", alt: "Beauty category artwork, makeup vanity" },
];

export default function VibesCategoryCards({ theme, onTheme }) {
  return <div className="vp-cat-grid" role="group" aria-label="Filter by category">
    {categories.map((cat) => {
      const selected = theme === cat.key;
      return <button key={cat.key} type="button" onClick={() => onTheme(cat.key)} aria-pressed={selected} className={selected ? "vp-cat vp-cat-on" : "vp-cat"}>
        {cat.image ? <Image src={cat.image} alt={cat.alt} fittingType="fill" focalPointX={0.5} focalPointY={0.5} className="vp-cat-img" /> : <span className="vp-cat-brand" aria-hidden="true" />}
        <span className="vp-cat-shade" aria-hidden="true" />
        <span className="vp-cat-label">{cat.label}</span>
      </button>;
    })}
  </div>;
}