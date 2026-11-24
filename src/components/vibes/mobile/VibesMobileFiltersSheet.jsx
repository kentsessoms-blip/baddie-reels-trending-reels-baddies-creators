import React from "react";
import { Grid3x3, Repeat2, Search, SquarePlay, SquareUser, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { VIBES_CONTENT_TAB_KEYS, VIBES_CONTENT_TAB_LABELS } from "@/lib/vibesContentTabs";

// Everything secondary on mobile lives here: the other browsing modes (their own
// existing queries and permissions), the feed order, the category filter and
// search. Radix handles focus trapping and Escape.
const MODE_ICONS = { posts: Grid3x3, videos: SquarePlay, reposts: Repeat2, tagged: SquareUser };
const FEEDS = [["for_you", "For You"], ["following", "Following"], ["newest", "Newest"], ["trending", "Trending"]];
const CATEGORIES = [["all", "All"], ["lifestyle", "Lifestyle"], ["business", "Business"], ["beauty", "Beauty"]];

export default function VibesMobileFiltersSheet({ open, onOpenChange, contentTab, onContentTab, tab, onTab, theme, onTheme, search, onSearch, sortable }) {
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="vm-sheet">
      <SheetHeader className="vm-sheet-head">
        <SheetTitle className="vm-sheet-title">Browse Baddie Reels</SheetTitle>
        <SheetDescription className="vm-sheet-desc">Switch what you browse, change the feed, or filter by category.</SheetDescription>
      </SheetHeader>
      <div className="vm-sheet-body">
        <section className="vm-group" aria-labelledby="vm-group-browse">
          <h3 id="vm-group-browse" className="vm-group-title">Browse</h3>
          <div className="vm-modes">
            {VIBES_CONTENT_TAB_KEYS.map((key) => {
              const Icon = MODE_ICONS[key];
              return <button
                key={key}
                type="button"
                onClick={() => { onContentTab(key); onOpenChange(false); }}
                aria-pressed={contentTab === key}
                className={contentTab === key ? "vm-mode vm-mode-on" : "vm-mode"}
              >
                <Icon aria-hidden="true" />
                <span>{VIBES_CONTENT_TAB_LABELS[key]}</span>
              </button>;
            })}
          </div>
        </section>
        {sortable && <section className="vm-group" aria-labelledby="vm-group-feed">
          <h3 id="vm-group-feed" className="vm-group-title">Feed</h3>
          <div className="vm-pills">
            {FEEDS.map(([key, label]) => <button key={key} type="button" onClick={() => onTab(key)} aria-pressed={tab === key} className={tab === key ? "vm-pill vm-pill-on" : "vm-pill"}>{label}</button>)}
          </div>
        </section>}
        <section className="vm-group" aria-labelledby="vm-group-category">
          <h3 id="vm-group-category" className="vm-group-title">Category</h3>
          <div className="vm-pills">
            {CATEGORIES.map(([key, label]) => <button key={key} type="button" onClick={() => onTheme(key)} aria-pressed={theme === key} className={theme === key ? "vm-pill vm-pill-on" : "vm-pill"}>{label}</button>)}
          </div>
        </section>
        <section className="vm-group">
          <label className="vm-sheet-search">
            <span className="sr-only">Search Baddie Reels</span>
            <Search className="vm-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              maxLength={60}
              placeholder="Creators, captions or #hashtags"
            />
            {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="vm-sheet-clear"><X className="h-4 w-4" /></button>}
          </label>
        </section>
      </div>
    </SheetContent>
  </Sheet>;
}