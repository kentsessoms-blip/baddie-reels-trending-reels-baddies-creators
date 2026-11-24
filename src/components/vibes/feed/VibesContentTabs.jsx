import React from "react";
import { Grid3x3, Repeat2, SquarePlay, SquareUser } from "lucide-react";
import { VIBES_CONTENT_TAB_KEYS, VIBES_CONTENT_TAB_LABELS } from "@/lib/vibesContentTabs";

const TAB_ICONS = { posts: Grid3x3, videos: SquarePlay, reposts: Repeat2, tagged: SquareUser };

// The content bar of the Baddie Reels page: four evenly spaced outline icons over
// a dark strip, the selected one bright white with a white underline beneath it
// and the rest muted. Each tab carries a visible label as well as its icon, so
// the control is never icon-only, and arrow keys move between tabs the way a
// tablist is expected to.
export default function VibesContentTabs({ value, onChange, className = "" }) {
  const move = (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = VIBES_CONTENT_TAB_KEYS.indexOf(value);
    const last = VIBES_CONTENT_TAB_KEYS.length - 1;
    const next = event.key === "Home" ? 0
      : event.key === "End" ? last
        : event.key === "ArrowLeft" ? (index <= 0 ? last : index - 1)
          : (index >= last ? 0 : index + 1);
    onChange(VIBES_CONTENT_TAB_KEYS[next]);
    event.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
  };

  return <div className={`vp-content-tabs${className ? ` ${className}` : ""}`} role="tablist" aria-label="Baddie Reels content" onKeyDown={move}>
    {VIBES_CONTENT_TAB_KEYS.map((key) => {
      const Icon = TAB_ICONS[key];
      const selected = value === key;
      return <button
        key={key}
        type="button"
        role="tab"
        aria-selected={selected}
        tabIndex={selected ? 0 : -1}
        onClick={() => onChange(key)}
        className={selected ? "vp-content-tab vp-content-tab-on" : "vp-content-tab"}
      >
        <Icon className="vp-content-tab-icon" aria-hidden="true" />
        <span className="vp-content-tab-label">{VIBES_CONTENT_TAB_LABELS[key]}</span>
      </button>;
    })}
  </div>;
}