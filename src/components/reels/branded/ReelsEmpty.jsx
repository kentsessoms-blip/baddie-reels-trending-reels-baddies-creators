import React from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Lock, SearchX, WifiOff } from "lucide-react";

// Honest states. Nothing here invents reels, creators or counts to fill space.
export default function ReelsEmpty({ kind, tab, query, reason, signedIn, onRetry, onClearSearch, onCreate }) {
  if (kind === "restricted") {
    return (
      <div className="br-empty">
        <span className="br-empty-icon"><Lock size={22} aria-hidden="true" /></span>
        <h2>Baddie Reels isn't open right now</h2>
        <p>{reason || "The Baddie Reels feed is closed at the moment. Your BaddieLink page and links are unaffected."}</p>
        <Link to="/" className="br-empty-cta">Back to BaddieLink</Link>
      </div>
    );
  }

  if (kind === "error") {
    return (
      <div className="br-empty">
        <span className="br-empty-icon"><WifiOff size={22} aria-hidden="true" /></span>
        <h2>The feed couldn't load</h2>
        <p>Check your connection and try again. Nothing has changed on your account.</p>
        <button type="button" className="br-empty-cta br-empty-cta-primary" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (kind === "no-results") {
    return (
      <div className="br-empty">
        <span className="br-empty-icon"><SearchX size={22} aria-hidden="true" /></span>
        <h2>No reels for “{query}”</h2>
        <p>Try another creator's handle or a different #topic.</p>
        <button type="button" className="br-empty-cta" onClick={onClearSearch}>Clear search</button>
      </div>
    );
  }

  if (tab === "following") {
    return (
      <div className="br-empty">
        <span className="br-empty-icon"><Clapperboard size={22} aria-hidden="true" /></span>
        <h2>No reels from creators you follow</h2>
        <p>{signedIn ? "Follow a creator and their published reels appear here." : "Sign in to see reels from the creators you follow."}</p>
        <Link to={signedIn ? "/vibes/welcome" : "/login?returnTo=%2Freels"} className="br-empty-cta br-empty-cta-primary">
          {signedIn ? "Find creators" : "Sign in"}
        </Link>
      </div>
    );
  }

  if (tab === "trending") {
    return (
      <div className="br-empty">
        <span className="br-empty-icon"><Clapperboard size={22} aria-hidden="true" /></span>
        <h2>Nothing trending yet</h2>
        <p>Trending only shows reels people have actually watched, so it stays empty until real views come in.</p>
        <Link to="/vibes/welcome" className="br-empty-cta">Browse the feed</Link>
      </div>
    );
  }

  return (
    <div className="br-empty">
      <span className="br-empty-icon"><Clapperboard size={22} aria-hidden="true" /></span>
      <h2>No Baddie Reels yet</h2>
      <p>Nothing is shown here until a creator publishes a real reel. When one is approved for the feed, it plays right here.</p>
      <button type="button" className="br-empty-cta br-empty-cta-primary" onClick={onCreate}>Post the first Baddie Reel</button>
    </div>
  );
}