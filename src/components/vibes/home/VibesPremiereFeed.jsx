import React from "react";
import VibesMobileFeed from "@/components/vibes/mobile/VibesMobileFeed";
import useMobileLayout from "@/hooks/useMobileLayout";
import VibesDiscoveryFeed from "@/components/vibes/home/VibesDiscoveryFeed";
import "@/components/vibes/home/vibes-discovery.css";

export default function VibesPremiereFeed(props) {
  // Under the desktop breakpoint the page renders the mobile watch shell; at
  // desktop widths everything below stays exactly as it was.
  const mobile = useMobileLayout(767);
  return mobile ? <VibesMobileFeed {...props} /> : <VibesDiscoveryFeed {...props} />;
}