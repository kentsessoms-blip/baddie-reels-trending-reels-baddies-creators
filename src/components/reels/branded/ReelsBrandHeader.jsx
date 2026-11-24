import React from "react";
import { Link } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";

// The Baddie Reels wordmark and feed tabs. The wordmark links back to
// BaddieLink, so /reels is a destination inside the same app and the same
// account — never a second product with its own sign-in.
const TABS = [
  { id: "for_you", label: "For You" },
  { id: "following", label: "Following" },
  { id: "trending", label: "Trending" },
];

export default function ReelsBrandHeader({ tab, onTab, searchOpen, search, onSearch, onToggleSearch, onCreate }) {
  return (
    <header className="br-head">
      <div className="br-head-row">
        <Link to="/" className="br-brand" aria-label="Baddie Reels — back to BaddieLink">
          <span className="br-mark" aria-hidden="true" />
          <span className="br-word">Baddie<em>Reels</em></span>
        </Link>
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
          <button type="button" className="br-create" onClick={onCreate}>
            <Plus size={15} aria-hidden="true" /> Create
          </button>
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

      <div className="br-tabs" role="tablist" aria-label="Baddie Reels feeds">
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
    </header>
  );
}