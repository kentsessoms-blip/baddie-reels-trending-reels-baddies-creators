import React, { useEffect, useRef, useState } from "react";
import useMobileLayout from "@/hooks/useMobileLayout";

// Whole-post embeds retain every provider control, scaled to the compact frame.
export default function VibeEmbedFrame({ className, cardFrame, children }) {
  const mobile = useMobileLayout(767);
  const frame = useRef(null);
  const [width, setWidth] = useState(0);
  const compactPost = mobile && !!cardFrame;
  useEffect(() => {
    if (!compactPost || !frame.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [compactPost]);
  const height = cardFrame === "instagram" ? 330 * 16 / 9 + 190 : cardFrame === "instagram-square" ? 520 : 330 * 9 / 16 + 170;
  const scale = width ? Math.min(width / 330, (width * 9 / 16) / height) : 0;
  return <div ref={frame} className={className}>
    {compactPost ? <div className="vf-compact-provider-post" style={{ width: 330, height, transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</div> : children}
  </div>;
}