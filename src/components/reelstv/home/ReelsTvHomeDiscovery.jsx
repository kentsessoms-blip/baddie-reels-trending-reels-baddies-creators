import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Search, X } from "lucide-react";
import ReelsTvHomeChips from "./ReelsTvHomeChips";

// Discovery: search, categories and locations, with the privacy rule stated in
// the page itself. The results under it are the page's real creator and reel
// rows, so nothing here stands in for data that does not exist.
export default function ReelsTvHomeDiscovery({ query, onQuery, chip, onChip }) {
  return (
    <section className="rtvh-sec" id="discover" aria-labelledby="rtvh-discover-title">
      <p className="rtvh-kicker">Discover</p>
      <h2 id="rtvh-discover-title" className="rtvh-sec-title">
        Find your <em>people.</em>
      </h2>
      <p className="rtvh-sec-lead">
        Search creators and reels, browse by category, or explore baddies by country and city.
        Only approved, opted-in creators and published reels appear here.
      </p>

      <div className="rtvh-search">
        <Search size={17} aria-hidden="true" className="rtvh-search-icon" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search creators, reels or hashtags"
          aria-label="Search creators, reels or hashtags"
        />
        {query && (
          <button type="button" className="rtvh-search-clear" onClick={() => onQuery("")} aria-label="Clear search">
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      <ReelsTvHomeChips active={chip} onChange={onChip} />

      <div className="rtvh-discover-meta">
        <Link to="/reels-tv/places">
          <MapPin size={14} aria-hidden="true" /> Browse by location
        </Link>
        <Link to="/links">Open the creator directory</Link>
      </div>

      <p className="rtvh-note">
        Discovery is opt-in. A creator appears only after they consent to being found, submit their
        profile for review and it is approved, and no precise location is ever published. Followers,
        views and tips are counted from real activity, never invented.
      </p>
    </section>
  );
}