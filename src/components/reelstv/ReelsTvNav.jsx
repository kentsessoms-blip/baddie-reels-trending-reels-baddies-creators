import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Crown, Flame, Globe, Link2, Menu, Play, Search, Sparkles, User, X } from "lucide-react";

const LINKS = [
  { key: "all", label: "For You", icon: Sparkles },
  { key: "trending", label: "Trending", icon: Flame },
  { key: "latest", label: "Latest", icon: Play },
  { key: "verified", label: "Verified", icon: BadgeCheck },
];

// One row: brand, centred sections, icon utilities and the pink join pill.
// On the homepage the sections switch the feed in place; on the secondary pages
// the same links navigate back, so no control is ever a dead click.
export default function ReelsTvNav({ user, active = "", onSelect, searchOpen = false, query = "", onQuery, onToggleSearch }) {
  const interactive = typeof onSelect === "function";
  const searchable = typeof onToggleSearch === "function";
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="rtv-nav">
      <div className="rtv-wrap">
        <div className="rtv-nav-row">
          <Link to="/" className="rtv-brand" aria-label="BaddieReels.tv home">
            <span className="rtv-brand-mark"><Crown size={20} aria-hidden="true" /></span>
            <span className="rtv-brand-word">BaddieReels<em>.tv</em></span>
          </Link>

          <nav className="rtv-nav-links" aria-label="BaddieReels sections">
            <Link to="/destinations" className="rtv-nav-link">
              <Link2 size={14} aria-hidden="true" />
              Links
            </Link>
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
            <Link
              to={user ? "/dashboard" : "/login"}
              className="rtv-icon-btn"
              aria-label={user ? "Your profile" : "Log in"}
            >
              <User size={17} aria-hidden="true" />
            </Link>
            <Link to={user ? "/dashboard" : "/register"} className="rtv-join">
              {user ? "My Dashboard" : "Join Now"}
            </Link>
            <button
              type="button"
              className="rtv-menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="rtv-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="rtv-mobile-menu" className="rtv-menu-panel">
            {searchable ? (
              <button
                type="button"
                className="rtv-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  if (!searchOpen) onToggleSearch();
                }}
              >
                <Search size={16} aria-hidden="true" />
                Search
              </button>
            ) : (
              <Link to="/reels-tv" className="rtv-menu-item" onClick={() => setMenuOpen(false)}>
                <Search size={16} aria-hidden="true" />
                Search
              </Link>
            )}
            <Link
              to={user ? "/dashboard" : "/login"}
              className="rtv-menu-item"
              onClick={() => setMenuOpen(false)}
            >
              <User size={16} aria-hidden="true" />
              {user ? "Dashboard" : "Log in"}
            </Link>
            <Link to="/destinations" className="rtv-menu-item" onClick={() => setMenuOpen(false)}>
              <Link2 size={16} aria-hidden="true" />
              Links
            </Link>
            {LINKS.map((link) =>
              interactive ? (
                <button
                  key={link.key}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelect(link.key);
                  }}
                  className={active === link.key ? "rtv-menu-item rtv-on" : "rtv-menu-item"}
                  aria-current={active === link.key ? "page" : undefined}
                >
                  <link.icon size={16} aria-hidden="true" />
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.key}
                  to="/reels-tv"
                  className="rtv-menu-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <link.icon size={16} aria-hidden="true" />
                  {link.label}
                </Link>
              )
            )}
            <Link to="/reels-tv/places" className="rtv-menu-item" onClick={() => setMenuOpen(false)}>
              <Globe size={16} aria-hidden="true" />
              Worldwide
            </Link>
          </div>
        )}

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