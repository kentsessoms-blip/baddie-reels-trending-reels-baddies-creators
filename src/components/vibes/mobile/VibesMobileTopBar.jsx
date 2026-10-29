import React from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import MobileNav from "@/components/nav/MobileNav";

// The compact mobile header: the shared hamburger menu (its BaddieVibes entry
// stays /vibes/welcome), a small wordmark, and one button that opens the
// browsing/filter sheet. Nothing here is a stacked navigation row.
export default function VibesMobileTopBar({ onOpenFilters, filterCount = 0, filtersOpen = false }) {
  return <header className="vm-topbar">
    <MobileNav triggerClassName="mn-trigger vm-menu" />
    <Link to="/vibes" className="vm-brand" aria-label="BaddieVibes feed">Baddie<span>Vibes</span></Link>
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