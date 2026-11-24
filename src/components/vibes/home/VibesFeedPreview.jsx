import React from "react";

export default function VibesFeedPreview({ theme = "all", onCreate }) {
  const label = theme === "all" ? "" : ` in ${theme}`;
  return <div className="vp-empty-state">
    <p className="vp-empty-title">No videos{label} yet</p>
    <p className="vp-empty-sub">Baddie Reels is a short-video feed. Be the first to share your vibe.</p>
    {onCreate && <button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button>}
  </div>;
}