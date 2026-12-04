import React from "react";
import { Search, X } from "lucide-react";

// The page's one search field. It matches creators, reel titles, captions and
// hashtags on the server-side feed the page already loaded.
export default function ReelsTvHomeSearch({ value, onChange, inputRef }) {
  return (
    <div className="rtvh-search-wrap">
      <div className="rtvh-search">
        <Search size={17} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search creators, reels and hashtags"
          aria-label="Search creators, reels and hashtags"
          enterKeyHint="search"
          autoComplete="off"
        />
        {value && (
          <button type="button" className="rtvh-search-clear" onClick={() => onChange("")} aria-label="Clear search">
            <X size={13} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}