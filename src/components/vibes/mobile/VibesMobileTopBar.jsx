import React from "react";
import { Link } from "react-router-dom";
import { Bell, Plus, SlidersHorizontal } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import BaddieBrand from "@/components/brand/BaddieBrand";

// The compact mobile header: the shared Baddie hamburger menu (its BaddieVibes
// entry opens the welcome landing page), a small wordmark, and one button that
// opens the browsing/filter sheet. Nothing here is a stacked navigation row.
export default function VibesMobileTopBar({ onOpenFilters, filterCount = 0, filtersOpen = false, onCreate, onNotifications, unreadActivity = 0, user }) {
  return <header className="vm-topbar">
    <BaddieMenuTrigger className="mn-trigger vm-menu" />
    <BaddieBrand to="/vibes" suffix="Vibes" className="vm-brand" />
    <button type="button" className="vm-filters" onClick={() => onCreate?.()} aria-label="Create a Baddie Reel"><Plus aria-hidden="true" /></button>
    <button type="button" className="vm-filters relative" onClick={() => user ? onNotifications?.() : base44.auth.redirectToLogin(window.location.href)} aria-label={unreadActivity ? `Activity, ${unreadActivity} new` : "Activity"}><Bell aria-hidden="true" />{unreadActivity > 0 && <span className="vm-filters-dot" aria-hidden="true" />}</button>
    <button
      type="button"
      className="vm-filters"
      onClick={onOpenFilters}
      aria-expanded={filtersOpen}
      aria-haspopup="dialog"
      aria-label={filterCount > 0 ? `Browsing modes and filters — ${filterCount} active` : "Browsing modes and filters"}
    >
      <SlidersHorizontal aria-hidden="true" />
      {filterCount > 0 && <span className="vm-filters-dot" aria-hidden="true" />}
    </button>
  </header>;
}