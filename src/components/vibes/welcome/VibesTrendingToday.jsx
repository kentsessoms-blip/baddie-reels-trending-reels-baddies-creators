import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, reelPlaceholderStyle, reelThumbnailUrl } from "@/lib/reels";

// "Trending today" on the BaddieVibes welcome page — the vibes members actually
// watched the most since the visitor's own midnight. The board is built from
// recorded watches only, so an empty day says so instead of inventing numbers.

const DISPLAY_LIMIT = 8;
const SKELETON_COUNT = 4;

function localMidnightIso() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
}

function compactCount(value) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(Number(value) || 0);
}

function TrendingCard({ vibe, rank }) {
  const thumbnail = reelThumbnailUrl(vibe) || vibe.creator?.photo_url || null;
  const views = Number(vibe.views_today || 0);
  return <article className="vw-trend-card">
    <Link
      to={`/vibe/${vibe.id}`}
      className="vw-trend-media"
      style={thumbnail ? undefined : reelPlaceholderStyle(vibe.creator?.theme_color, vibe.platform)}
      aria-label={`Watch ${vibe.title}`}
    >
      {thumbnail && <Image src={thumbnail} alt="" fittingType="fill" className="vw-trend-img" />}
      <span className="vw-trend-shade" />
      <span className="vw-trend-rank">{rank}</span>
      <span className="vw-trend-play"><Play className="h-5 w-5 fill-current" /></span>
    </Link>
    <div className="vw-trend-meta">
      {vibe.creator?.username && <Link to={`/${vibe.creator.username}`} className="vw-trend-handle">@{vibe.creator.username}</Link>}
      <p className="vw-trend-caption">{vibe.caption || vibe.title}</p>
      <p className="vw-trend-views">
        <Eye className="h-3.5 w-3.5" />
        {compactCount(views)} {views === 1 ? "view" : "views"} today
      </p>
    </div>
  </article>;
}

export default function VibesTrendingToday() {
  // null = still loading; the section resolves to the board, an honest empty
  // note, or nothing at all while the feed is switched off.
  const [board, setBoard] = useState(null);

  useEffect(() => {
    let active = true;
    reelCall("getTrendingVibesToday", { since: localMidnightIso() })
      .then((data) => { if (active) setBoard(data || { state: "error" }); })
      .catch(() => { if (active) setBoard({ state: "error" }); });
    return () => { active = false; };
  }, []);

  if (!board) {
    return <section className="vw-trending" aria-busy="true">
      <div className="vw-trending-head">
        <div>
          <p className="vw-kicker">Trending today</p>
          <h2>MOST WATCHED <span>RIGHT NOW</span></h2>
        </div>
      </div>
      <p className="vw-trending-note">Ranked by real watches recorded since midnight.</p>
      <div className="vw-trending-grid">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => <span key={i} className="vw-trend-skeleton" />)}
      </div>
    </section>;
  }

  if (board.state === "unavailable" || board.state === "error") return null;

  const items = (board.items || []).slice(0, DISPLAY_LIMIT);
  return <section className="vw-trending" id="trending">
    <div className="vw-trending-head">
      <div>
        <p className="vw-kicker">Trending today</p>
        <h2>MOST WATCHED <span>RIGHT NOW</span></h2>
      </div>
      <Link to="/vibes" className="vw-btn-outline">WATCH ALL VIBES</Link>
    </div>
    {items.length > 0 && <p className="vw-trending-note">Ranked by real watches recorded since midnight — one per viewer session.</p>}
    {items.length
      ? <div className="vw-trending-grid">
          {items.map((vibe, i) => <TrendingCard key={vibe.id} vibe={vibe} rank={i + 1} />)}
        </div>
      : <p className="vw-trending-empty">
          No watches recorded yet today. The first vibes to get watched will rank here — <Link to="/vibes">start watching</Link>.
        </p>}
  </section>;
}