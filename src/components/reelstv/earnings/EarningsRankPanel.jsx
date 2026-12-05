import React from "react";
import { Trophy } from "lucide-react";

function RankLine({ label, rank }) {
  if (!rank) return null;
  return (
    <div className="ce-rank-line">
      <span className="ce-rank-line-label">{label}</span>
      <span className="ce-rank-line-value">
        {rank.position ? `#${rank.position} of ${rank.total}` : `Not ranked · ${rank.total} ranked`}
      </span>
    </div>
  );
}

// Ranking is computed from paid tips only, so a creator always sees where the
// number comes from rather than an unexplained badge.
export default function EarningsRankPanel({ ranking, windowDays }) {
  const allTime = ranking?.all_time;
  const position = allTime?.position;

  return (
    <section className="ce-card ce-rank" aria-labelledby="ce-rank-title">
      <div className="ce-rank-head">
        <p className="ce-stat-label" id="ce-rank-title">
          <Trophy size={13} aria-hidden="true" /> Platform ranking
        </p>
        {position ? (
          <p className="ce-rank-big">
            #{position}
            <span> of {allTime.total}</span>
          </p>
        ) : (
          <p className="ce-rank-big ce-rank-none">Not ranked yet</p>
        )}
        <p className="ce-stat-sub">
          {position
            ? `You are in the top ${allTime.top_percent}% of creators by tips received.`
            : "Creators appear in the ranking after their first paid tip."}
        </p>
      </div>

      <div className="ce-rank-lines">
        <RankLine label="All-time tips" rank={allTime} />
        <RankLine label={`Last ${windowDays || 30} days`} rank={ranking?.window} />
        <p className="ce-rank-note">
          Ranked on total tips received across every BaddieReels creator, highest first.
        </p>
      </div>
    </section>
  );
}