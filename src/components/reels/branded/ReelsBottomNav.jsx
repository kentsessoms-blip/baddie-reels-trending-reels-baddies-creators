import React from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Compass, Home, Plus, UserRound } from "lucide-react";

// Mobile-only bottom navigation. It is a flex child of the shell rather than a
// fixed overlay, so it never covers the feed. On desktop it is not rendered
// visible at all and the same destinations sit in the top bar.
export default function ReelsBottomNav({ user, onDiscover, onCreate, onReels }) {
  return (
    <nav className="br-bottomnav" aria-label="Baddie Reels navigation">
      <Link to="/baddielink" className="br-navitem">
        <Home size={20} aria-hidden="true" />
        Link
      </Link>
      <button type="button" className="br-navitem" onClick={onDiscover}>
        <Compass size={20} aria-hidden="true" />
        Discover
      </button>
      <button type="button" className="br-navitem" onClick={onCreate} aria-label="Create a Baddie Reel">
        <span className="br-navcreate"><Plus size={20} aria-hidden="true" /></span>
        Create
      </button>
      <button type="button" className="br-navitem br-navitem-on" onClick={onReels} aria-current="page">
        <Clapperboard size={20} aria-hidden="true" />
        Reels
      </button>
      <Link to={user ? "/dashboard" : "/login"} className="br-navitem">
        <UserRound size={20} aria-hidden="true" />
        Studio
      </Link>
    </nav>
  );
}
