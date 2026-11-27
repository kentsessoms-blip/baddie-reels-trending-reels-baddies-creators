import React from "react";
import { Link } from "react-router-dom";
import { Compass, Flame, Home, Link2, Plus, User } from "lucide-react";

export default function ReelsTvBottomNav({ active = "", onSelect, user }) {
  const interactive = typeof onSelect === "function";

  return (
    <nav className="rtv-bottom" aria-label="BaddieReels navigation">
      <Link to="/" className={active === "all" ? "rtv-bottom-item rtv-on" : "rtv-bottom-item"}>
        <Home size={20} aria-hidden="true" /> Home
      </Link>
      <Link to="/destinations" className={active === "links" ? "rtv-bottom-item rtv-on" : "rtv-bottom-item"}>
        <Link2 size={20} aria-hidden="true" /> Links
      </Link>
      <Link to="/reels-tv/places" className={active === "explore" ? "rtv-bottom-item rtv-on" : "rtv-bottom-item"}>
        <Compass size={20} aria-hidden="true" /> Explore
      </Link>
      <Link to={user ? "/dashboard" : "/register"} className="rtv-bottom-item rtv-bottom-upload">
        <span><Plus size={16} aria-hidden="true" /></span> Upload
      </Link>
      {interactive ? (
        <button
          type="button"
          onClick={() => onSelect("trending")}
          className={active === "trending" ? "rtv-bottom-item rtv-on" : "rtv-bottom-item"}
        >
          <Flame size={20} aria-hidden="true" /> Trending
        </button>
      ) : (
        <Link to="/reels-tv" className="rtv-bottom-item">
          <Flame size={20} aria-hidden="true" /> Trending
        </Link>
      )}
      <Link
        to={user ? "/dashboard" : "/login"}
        className={active === "profile" ? "rtv-bottom-item rtv-on" : "rtv-bottom-item"}
      >
        <User size={20} aria-hidden="true" /> Profile
      </Link>
    </nav>
  );
}