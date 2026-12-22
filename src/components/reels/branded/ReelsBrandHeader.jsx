import React from "react";
import { Link } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";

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
  searchOpen,
  search,
  onSearch,
  onToggleSearch,
  onCreate,
  onDiscover,
  onReels,
  user,
}) {
  return (
    <header className="br-head">
      <div className="br-head-row">
        <Link to="/" className="br-brand" aria-label="Baddie Reels — back to BaddieLink">
          <span className="br-mark" aria-hidden="true" />
          <span className="br-word">Baddie<em>Reels</em></span>
        </Link>

        <div className="br-desktop-nav">
          <Link to="/" className="br-desktop-link">Home</Link>
          <button type="button" className="br-desktop-link" onClick={onDiscover}>Discover</button>
          <button type="button" className="br-desktop-link br-desktop-link-on" onClick={onReels} aria-current="page">Reels</button>
          <Link to={user ? "/dashboard" : "/login"} className="br-desktop-link">Profile</Link>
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
          <button type="button" className="br-create" onClick={onCreate}>
            <Plus size={15} aria-hidden="true" /> Create
          </button>
          <BaddieMenuTrigger className="br-icon-btn" />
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