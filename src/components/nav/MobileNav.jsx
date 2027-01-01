import React from "react";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import "@/components/nav/mobile-nav.css";

// Existing page headers keep their placement and open the shared drawer.
export default function MobileNav({ tone = "dark", triggerClassName = "" }) {
  return <BaddieMenuTrigger className={triggerClassName || `mn-trigger mn-shared-trigger mn-tone-${tone}`} size={20} />;
}