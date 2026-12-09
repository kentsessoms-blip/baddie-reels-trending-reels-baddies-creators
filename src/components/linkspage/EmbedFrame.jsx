import React from "react";

// Renders a real player for a supported provider. Nothing is autoplayed, and
// the iframe only loads when the visitor scrolls it into view.
export default function EmbedFrame({ embed }) {
  return (
    <div className="lp-embed" style={{ borderRadius: "16px", aspectRatio: embed.ratio }}>
      <iframe
        src={embed.src}
        title={embed.title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ height: "100%", width: "100%" }}
      />
    </div>
  );
}