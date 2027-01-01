import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import BaddieBrand from "@/components/brand/BaddieBrand";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import { REEL_CATEGORIES } from "./reelsCategories";
import "@/components/brand/brand.css";

// The Baddie Reels wordmark, feed tabs and search. On desktop the five
// destinations live here; on mobile they move to the bottom navigation.
const TABS = [
  { id: "for_you", label: "For You" },
  { id: "following", label: "Following" },
  { id: "trending", label: "Trending" },
];

export default function ReelsBrandHeader({
  tab,
  onTab,
  theme,
  onTheme,
  searchOpen,
  search,
  onSearch,
  onToggleSearch,
  onCreate,
  onDiscover,
  onReels,
  user,
}) {
  const swipe = useRef(null);
  const suppressClick = useRef(false);
  const swipeStrip = (items, selected, select) => ({
    onPointerDown(event) {
      if (!event.isPrimary) { swipe.current = null; return; }
      suppressClick.current = false;
      swipe.current = event.pointerType === "touch" && window.matchMedia("(max-width: 1023px)").matches
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
    },
    onPointerCancel() { swipe.current = null; },
    onPointerUp(event) {
      const start = swipe.current;
      swipe.current = null;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) < 36 || Math.abs(dx) <= 1.4 * Math.abs(event.clientY - start.y)) return;
      suppressClick.current = true;
      const index = items.findIndex(({ id }) => id === selected) + (dx < 0 ? 1 : -1);
      if (!items[index]) return;
      const strip = event.currentTarget;
      const button = strip.children[index];
      const bounds = strip.getBoundingClientRect();
      const target = button.getBoundingClientRect();
      if (target.left < bounds.left) strip.scrollBy({ left: target.left - bounds.left });
      else if (target.right > bounds.right) strip.scrollBy({ left: target.right - bounds.right });
      select(items[index].id);
      window.base44NativeBridge?.haptics?.selection();
    },
    onClickCapture(event) {
      if (!suppressClick.current || event.detail === 0) return;
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  });

  return (
    <header className="br-head">
      <div className="br-head-row">
        <BaddieBrand to="/reels-tv" suffix="Reels" />

        <div className="br-desktop-nav">
          <Link to="/baddielink" className="br-desktop-link">BaddieLink</Link>
          <button type="button" className="br-desktop-link" onClick={onDiscover}>Discover</button>
          <button type="button" className="br-desktop-link br-desktop-link-on" onClick={onReels} aria-current="page">Reels</button>
          <Link to={user ? "/dashboard" : "/login"} className="br-desktop-link">Creator Studio</Link>
        </div>

        <div className="br-head-actions">
          <button
            type="button"
            className="br-icon-btn"
            aria-label={searchOpen ? "Close search" : "Search creators and topics"}
            aria-expanded={searchOpen}
            onClick={onToggleSearch}
          >
            {searchOpen ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="br-create" onClick={onCreate} aria-label="Create a reel">
            <Plus size={17} aria-hidden="true" /> <span className="br-create-label">Create</span>
          </button>
          <BaddieMenuTrigger className="br-icon-btn br-inline-menu" size={20} />
        </div>
      </div>

      {searchOpen && (
        <div className="br-search">
          <Search size={16} aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search a creator or #topic"
            aria-label="Search Baddie Reels by creator or topic"
            autoFocus
          />
        </div>
      )}

      <div className="br-tabs" role="tablist" aria-label="Baddie Reels feeds" {...swipeStrip(TABS, tab, onTab)}>
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "br-tab br-tab-active" : "br-tab"}
            onClick={() => onTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="br-mobile-categories" role="group" aria-label="Reel categories" {...swipeStrip(REEL_CATEGORIES, theme, onTheme)}>{REEL_CATEGORIES.map(category => <button type="button" key={category.id || "all"} className={theme === category.id ? "br-mini-category is-selected" : "br-mini-category"} aria-pressed={theme === category.id} onClick={() => onTheme(category.id)}>{category.label}</button>)}</div>
    </header>
  );
}