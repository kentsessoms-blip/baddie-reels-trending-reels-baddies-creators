import React from "react";

export const HOME_CHIPS = [
  { key: "for_you", label: "For You" },
  { key: "trending", label: "Trending" },
  { key: "beauty", label: "Beauty" },
  { key: "fashion", label: "Fashion" },
  { key: "lifestyle", label: "Lifestyle" },
  { key: "music", label: "Music" },
  { key: "live", label: "Live" },
  { key: "new", label: "New" },
];

export function chipLabel(key) {
  return HOME_CHIPS.find((chip) => chip.key === key)?.label || "For You";
}

export default function ReelsTvHomeChips({ active, onChange }) {
  return (
    <div className="rtvh-chips" role="group" aria-label="Browse reels by category">
      {HOME_CHIPS.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className={active === chip.key ? "rtvh-chip rtvh-chip-on" : "rtvh-chip"}
          aria-pressed={active === chip.key}
          onClick={() => onChange(chip.key)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}