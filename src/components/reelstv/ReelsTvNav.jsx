import React from "react";
import { Link } from "react-router-dom";
import { Crown, Flame, Play, Search, Sparkles, Globe, BadgeCheck, X } from "lucide-react";

const LINKS = [
  { key: "all", label: "For You", icon: Sparkles },
  { key: "trending", label: "Trending", icon: Flame },
  { key: "latest", label: "Latest", icon: Play },
  { key: "verified", label: "Verified", icon: BadgeCheck },
];

// The bar is shared by the homepage and the secondary pages. On the homepage it
// switches the feed in place; elsewhere the same links navigate back to the
// feed, so no control is ever a dead click.
export default function ReelsTvNav({ user, active = "", onSelect, searchOpen = false, query = "", onQuery, onToggleSearch }) {
  const interactive = typeof onSelect === "function";
  const searchable = typeof onToggleSearch === "function";

  return (
    <header className="rtv-nav">
      <div className="rtv-wrap">
        <div className="rtv-nav-row">
          <Link to="/reels-tv" className="rtv-brand" aria-label="BaddieReels.tv home">
            <span className="rtv-brand-mark"><Crown size={19} aria-hidden="true" /></span>
            <span className="rtv-brand-word">BaddieReels<em>.tv</em></span>
          </Link>

          <nav className="rtv-nav-links" aria-label="BaddieReels sections">
            {LINKS.map((link) =>
              interactive ? (
                <button
                  key={link.key}
                  type="button"
                  onClick={() => onSelect(link.key)}
                  className={active === link.key ? "rtv-nav-link rtv-on" : "rtv-nav-link"}
                  aria-current={active === link.key ? "page" : undefined}
                >
                  <link.icon size={14} aria-hidden="true" />
                  {link.label}
                </button>
              ) : (
                <Link key={link.key} to="/reels-tv" className="rtv-nav-link">
                  <link.icon size={14} aria-hidden="true" />
                  {link.label}
                </Link>
              )
            )}
            <Link to="/reels-tv/places" className="rtv-nav-link">
              <Globe size={14} aria-hidden="true" />
              Worldwide
            </Link>
          </nav>

          <div className="rtv-nav-right">
            {searchable ? (
              <button
                type="button"
                onClick={onToggleSearch}
                className="rtv-icon-btn"
                aria-label={searchOpen ? "Close search" : "Search reels and creators"}
                aria-expanded={searchOpen}
              >
                {searchOpen ? <X size={17} aria-hidden="true" /> : <Search size={17} aria-hidden="true" />}
              </button>
            ) : (
              <Link to="/reels-tv" className="rtv-icon-btn" aria-label="Search reels and creators">
                <Search size={17} aria-hidden="true" />
              </Link>
            )}
            {user ? (
              <Link to="/dashboard" className="rtv-join">My Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="rtv-login">Login</Link>
                <Link to="/register" className="rtv-join">Join Now</Link>
              </>
            )}
          </div>
        </div>

        {searchable && searchOpen && (
          <label className="rtv-searchbar">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Search reels, captions and creators"
              autoFocus
            />
          </label>
        )}
      </div>
    </header>
  );
}