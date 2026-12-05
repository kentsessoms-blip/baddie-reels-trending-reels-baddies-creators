import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import FeedPreferencesButton from "@/components/vibes/feed/FeedPreferencesButton";

export default function VibesMasthead({ user, onCreate }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  return <header className="vp-masthead">
    <Link to="/vibes" className="vp-masthead-logo" aria-label="Baddie Reels home">Baddie<span className="vp-masthead-accent">Vibes</span><span className="vp-masthead-tv">.tv</span></Link>
    <nav className="vp-masthead-nav" aria-label="Baddie Reels navigation">
      <Link to="/vibes" className="vp-masthead-link vp-masthead-active">Vibes</Link>
      <Link to="/vibes/welcome" className="vp-masthead-link">Welcome</Link>
      <Link to="/" className="vp-masthead-link">BaddieLink</Link>
      <a href="https://baddieclubs.com" className="vp-masthead-link" target="_blank" rel="noreferrer">BaddieClubs</a>
    </nav>
    <div className="vp-masthead-actions">
      <FeedPreferencesButton user={user} />
      {user ? <button type="button" className="vp-cta vp-masthead-cta" onClick={onCreate}><Plus />Create a vibe</button> : <Link to={account("/dashboard")} className="vp-cta vp-masthead-cta">Sign in</Link>}
    </div>
    <BaddieMenuTrigger className="vp-masthead-toggle" />
  </header>;
}