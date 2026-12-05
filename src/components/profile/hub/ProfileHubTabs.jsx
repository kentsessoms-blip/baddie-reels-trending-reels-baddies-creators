import React from "react";
import { Link } from "react-router-dom";
import "./profile-hub-tabs.css";

// The one tab row a creator profile shares everywhere: Reels, BaddieLink, Shop
// and BaddieTap. It either switches panels in place (`onSelect`) or navigates to
// the matching view (`to`), so the BaddieLink page can send a visitor back to the
// same creator's reels.
export default function ProfileHubTabs({ items = [], active = "", onSelect, tone = "dark" }) {
  return (
    <nav className={`phub-tabs ${tone === "light" ? "is-light" : ""}`} aria-label="Creator profile sections">
      {items.map((item) => {
        const Icon = item.icon;
        const label = (
          <>
            {Icon ? <Icon size={14} aria-hidden="true" /> : null}
            <span>{item.label}</span>
          </>
        );
        const className = item.key === active ? "phub-tab is-on" : "phub-tab";
        const current = item.key === active ? "page" : undefined;

        return item.to ? (
          <Link key={item.key} to={item.to} className={className} aria-current={current}>
            {label}
          </Link>
        ) : (
          <button
            key={item.key}
            type="button"
            className={className}
            aria-current={current}
            onClick={() => onSelect?.(item.key)}
          >
            {label}
          </button>
        );
      })}
    </nav>
  );
}