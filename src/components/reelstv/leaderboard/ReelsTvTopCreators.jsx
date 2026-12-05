import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Crown, Heart, Play, Trophy, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import "@/components/reelstv/leaderboard/leaderboard.css";

const CREATOR_DIRECTORY = "/reels-tv/places";

function money(cents) {
  const value = Number(cents || 0) / 100;
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 100 ? 0 : 2,
  });
}

function compact(value) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
    Number(value || 0)
  );
}

function initials(name) {
  return String(name || "?")
    .trim()
    .slice(0, 2)
    .toUpperCase();
}

// Ranked from real paid tips, taps on published reels and real follows. A
// creator appears only once their profile is public, so nobody is listed here
// who did not choose to be.
export default function ReelsTvTopCreators() {
  const board = useQuery({
    queryKey: ["reels-tv-top-creators"],
    queryFn: () => base44.functions.invoke("getTopCreators", { limit: 10 }).then((res) => res.data),
    staleTime: 60000,
    retry: false,
  });

  const items = board.data?.items || [];

  return (
    <section className="rtv-section rtv-leaderboard" aria-labelledby="rtv-leaderboard-title">
      <div className="rtv-section-head">
        <div className="rtv-section-heading">
          <h2 className="rtv-section-title" id="rtv-leaderboard-title">
            <Trophy size={17} aria-hidden="true" /> Top Creators
          </h2>
          <p className="rtv-section-sub">
            Ranked by tips received, reel taps and followers.
          </p>
        </div>
        <Link to={CREATOR_DIRECTORY} className="rtv-section-link">Browse all →</Link>
      </div>

      {board.isPending && (
        <div className="rtv-lb-skel" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => <span key={index} />)}
        </div>
      )}

      {board.isError && (
        <p className="rtv-lb-notice" role="alert">
          The leaderboard couldn't load.{" "}
          <button type="button" className="rtv-section-link" onClick={() => board.refetch()}>
            Try again
          </button>
        </p>
      )}

      {!board.isPending && !board.isError && items.length === 0 && (
        <div className="rtv-empty">
          <p className="rtv-empty-title">
            <Crown size={14} aria-hidden="true" /> No creators ranked yet
          </p>
          <p className="rtv-empty-body">
            This board fills from real activity: tips fans send, taps on published reels and follows. No creator
            has enough of any yet, so nothing is shown rather than numbers that aren't real.
          </p>
          <Link to={CREATOR_DIRECTORY} className="rtv-empty-cta">Meet the Baddies</Link>
        </div>
      )}

      {items.length > 0 && (
        <ol className="rtv-lb-list">
          {items.map((creator) => (
            <li key={creator.user_id} className={`rtv-lb-rank-${creator.rank}`}>
              <Link
                to={`/reels-tv/creator/${encodeURIComponent(creator.username)}`}
                className="rtv-lb-row"
                aria-label={`Number ${creator.rank}, ${creator.display_name}, ${money(creator.tips_cents)} in tips`}
              >
                <span className="rtv-lb-rank" aria-hidden="true">{creator.rank}</span>

                <span className="rtv-lb-person">
                  <span className="rtv-lb-avatar">
                    {creator.photo_url
                      ? <Image src={creator.photo_url} alt="" fittingType="fill" />
                      : initials(creator.display_name)}
                  </span>
                  <span className="rtv-lb-meta">
                    <span className="rtv-lb-name">
                      {creator.display_name}
                      {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
                    </span>
                    <span className="rtv-lb-handle">@{creator.username}</span>
                  </span>
                </span>

                <span className="rtv-lb-stats">
                  <span className="rtv-lb-stat rtv-lb-tips">
                    <Heart size={11} aria-hidden="true" />{money(creator.tips_cents)}
                  </span>
                  <span className="rtv-lb-stat" aria-label={`${compact(creator.taps)} reel taps`}>
                    <Play size={11} className="fill-current" aria-hidden="true" />{compact(creator.taps)}
                  </span>
                  <span className="rtv-lb-stat" aria-label={`${compact(creator.followers)} followers`}>
                    <Users size={11} aria-hidden="true" />{compact(creator.followers)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}