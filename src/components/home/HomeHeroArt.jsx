import React from "react";

// CSS-only cinematic background art. No video asset — original gradient mesh
// with subtle drift. Respects prefers-reduced-motion (static when reduced).
// A suitable licensed background video would replace this; none exists yet.
export default function HomeHeroArt() {
  return (
    <div className="cine-art" aria-hidden="true">
      <div className="cine-art-mid" />
      <div className="cine-grid" />
    </div>
  );
}