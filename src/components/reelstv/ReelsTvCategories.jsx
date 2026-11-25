import React, { useState } from "react";
import { BadgeCheck, ChevronDown, Flame, Globe, LayoutGrid, MapPin, MoreHorizontal, Play, Sparkles } from "lucide-react";

// The first nine pills are the ones the design shows. "More" reveals the rest
// of the real themes rather than pretending there are only nine.
export const PRIMARY_CATEGORIES = [
  { key: "all", label: "All", icon: LayoutGrid },
  { key: "trending", label: "Trending", icon: Flame },
  { key: "latest", label: "Reels", icon: Play },
  { key: "verified", label: "Verified", icon: BadgeCheck },
  { key: "by_city", label: "By City", icon: MapPin },
  { key: "worldwide", label: "Worldwide", icon: Globe },
  { key: "fashion", label: "Fashion", icon: Sparkles },
  { key: "fitness", label: "Fitness", icon: Sparkles },
  { key: "dance", label: "Dance", icon: Sparkles },
];

export const MORE_CATEGORIES = [
  { key: "beauty", label: "Beauty" },
  { key: "nightlife", label: "Nightlife" },
  { key: "lifestyle", label: "Lifestyle" },
  { key: "travel", label: "Travel" },
  { key: "music", label: "Music" },
  { key: "hbcu", label: "HBCU" },
  { key: "models", label: "Models" },
  { key: "influencers", label: "Influencers" },
];

export default function ReelsTvCategories({ active, onChange }) {
  const [expanded, setExpanded] = useState(MORE_CATEGORIES.some((entry) => entry.key === active));

  return (
    <div className="rtv-cats">
      <div className="rtv-cats-scroll" role="tablist" aria-label="Reel categories">
        {PRIMARY_CATEGORIES.map((category) => (
          <button
            key={category.key}
            type="button"
            role="tab"
            aria-selected={active === category.key}
            onClick={() => onChange(category.key)}
            className={active === category.key ? "rtv-chip rtv-chip-on" : "rtv-chip"}
          >
            <category.icon size={13} aria-hidden="true" />
            {category.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          className="rtv-chip"
          aria-expanded={expanded}
        >
          {expanded ? <ChevronDown size={13} aria-hidden="true" /> : <MoreHorizontal size={13} aria-hidden="true" />}
          More
        </button>
        {expanded &&
          MORE_CATEGORIES.map((category) => (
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