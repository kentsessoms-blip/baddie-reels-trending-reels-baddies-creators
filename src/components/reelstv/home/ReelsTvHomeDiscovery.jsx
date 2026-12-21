import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import ReelsTvHomeChips from "./ReelsTvHomeChips";

// The header owns search; this section is the category browse control.
export default function ReelsTvHomeDiscovery({ chip, onChip }) {
  return (
    <section className="rtvh-sec rtvh-discovery" id="discover" aria-labelledby="rtvh-discover-title">
      <div className="rtvh-discovery-head">
        <h2 id="rtvh-discover-title" className="rtvh-sec-title">Discover reels</h2>
        <div className="rtvh-discover-meta">
          <Link to="/reels-tv/places"><MapPin size={15} aria-hidden="true" /> Worldwide</Link>
          <Link to="/links">Creator directory <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
      </div>
      <ReelsTvHomeChips active={chip} onChange={onChip} />
    </section>
  );
}
