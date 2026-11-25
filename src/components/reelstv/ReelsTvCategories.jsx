import React from "react";

export const REELS_TV_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "trending", label: "Trending" },
  { key: "verified", label: "Verified" },
  { key: "by_city", label: "By City" },
  { key: "worldwide", label: "Worldwide" },
  { key: "fashion", label: "Fashion" },
  { key: "beauty", label: "Beauty" },
  { key: "fitness", label: "Fitness" },
  { key: "dance", label: "Dance" },
  { key: "nightlife", label: "Nightlife" },
  { key: "lifestyle", label: "Lifestyle" },
  { key: "travel", label: "Travel" },
  { key: "music", label: "Music" },
  { key: "hbcu", label: "HBCU" },
  { key: "models", label: "Models" },
  { key: "influencers", label: "Influencers" },
];

export default function ReelsTvCategories({ active, onChange }) {
  return (
    <div className="rtv-cats">
      <div className="rtv-cats-scroll" role="tablist" aria-label="Reel categories">
        {REELS_TV_CATEGORIES.map((category) => (
          <button
            key={category.key}
            type="button"
            role="tab"
            aria-selected={active === category.key}
            onClick={() => onChange(category.key)}
            className={active === category.key ? "rtv-chip rtv-chip-on" : "rtv-chip"}
          >
            {category.label}
          </button>
        ))}
      </div>
    </div>
  );
}