import React from "react";
import { Globe2, Heart, UserRound } from "lucide-react";

// Branding band: BaddieReels is for women creators of every background.
// Watching stays open to everyone — nothing here claims the feed is women-only.
const POINTS = [
  {
    icon: Globe2,
    title: "Any background, any city",
    body: "Creators from every community and every part of the world share one feed and the same shot at being featured.",
  },
  {
    icon: UserRound,
    title: "Your reel, your profile",
    body: "Every reel opens the creator's own BaddieLink, so the followers, links and store stay hers.",
  },
  {
    icon: Heart,
    title: "Free to watch",
    body: "Anyone can watch public reels without an account. Posting is what needs a profile.",
  },
];

export default function ReelsTvWomenBand() {
  return (
    <section className="rtv-women" aria-labelledby="rtv-women-title">
      <div className="rtv-women-inner">
        <p className="rtv-women-kicker">
          <Heart size={11} aria-hidden="true" /> For women creators
        </p>
        <h2 id="rtv-women-title">
          Every woman. Every background. <span>Every reel.</span>
        </h2>
        <p className="rtv-women-lead">
          BaddieReels celebrates women creators of every background, body, age and city. The feed is
          free to watch for everyone, and when you are ready to post, the profile behind your reel is
          yours.
        </p>
        <ul className="rtv-women-list">
          {POINTS.map(({ icon: Icon, title, body }) => (
            <li key={title}>
              <Icon size={14} aria-hidden="true" />
              <span>
                <b>{title}.</b> {body}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}