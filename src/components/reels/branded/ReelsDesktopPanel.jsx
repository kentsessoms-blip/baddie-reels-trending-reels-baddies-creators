import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clapperboard, Compass, Link2, Nfc, Plus, Sparkles } from "lucide-react";
import { REEL_CATEGORIES } from "./reelsCategories";

export default function ReelsDesktopPanel({ side, theme, onTheme, onDiscover, onCreate, user }) {
  if (side === "left") return <aside className="br-desktop-panel br-browse-panel" aria-label="Discover Reels">
    <p className="br-panel-kicker">THE BADDIE NETWORK</p>
    <h2>Find your vibe.</h2>
    <p className="br-panel-copy">Discover creators and the stories they share.</p>
    <div className="br-panel-rule"/>
    <p className="br-panel-kicker">CATEGORIES</p>
    <div className="br-panel-cats">{REEL_CATEGORIES.map(category => <button key={category.id || "all"} type="button" className={theme === category.id ? "br-panel-cat is-selected" : "br-panel-cat"} aria-pressed={theme === category.id} onClick={() => onTheme(category.id)}>{category.label}<span aria-hidden="true">↗</span></button>)}</div>
    <button type="button" className="br-panel-link" onClick={onDiscover}><Compass size={18} /> Discover more</button>
    <Link to="/reels-tv" className="br-panel-link"><Clapperboard size={18} /> Browse all reels</Link>
  </aside>;
  return <aside className="br-desktop-panel br-creator-panel" aria-label="Creator tools">
    <p className="br-panel-kicker">CREATOR CLUB</p>
    <div className="br-club-icon"><Sparkles size={22} aria-hidden="true"/></div>
    <h2>Make it yours.</h2>
    <p className="br-panel-copy">Your video, personal page and creator business. All connected.</p>
    <button type="button" className="br-club-cta" onClick={onCreate}><Plus size={20} /> Create a reel</button>
    <Link to={user ? "/dashboard" : "/register"} className="br-panel-link"><ArrowUpRight size={18} />{user ? "Creator Studio" : "Create free profile"}</Link>
    <Link to="/baddielink" className="br-panel-link"><Link2 size={18} /> BaddieLink</Link>
    <Link to="/tap" className="br-panel-link"><Nfc size={18} /> BaddieTap</Link>
    <p className="br-panel-fine">Watch free. Explore at your own pace.</p>
  </aside>;
}
