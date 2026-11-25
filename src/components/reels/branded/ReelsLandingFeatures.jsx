import React from "react";
import { Play, Upload, Link2 } from "lucide-react";

const ITEMS = [
  {
    icon: Play,
    title: "A feed made for watching",
    body: "Full-screen vertical reels with likes, comments, saves and shares on every one. For You, Trending and Following.",
  },
  {
    icon: Upload,
    title: "Post your own",
    body: "Upload a video or link a reel from TikTok, Instagram or YouTube. Every submission is reviewed before it reaches the feed.",
  },
  {
    icon: Link2,
    title: "A profile behind it",
    body: "Each reel opens the creator's BaddieLink: socials, links, store, bookings and their AI profile, one tap away.",
  },
];

export default function ReelsLandingFeatures() {
  return (
    <section className="brl-section">
      <p className="brl-kicker">What it is</p>
      <h2 className="brl-h2">Short video that leads somewhere.</h2>
      <p className="brl-lead">
        Baddie Reels is the video side of BaddieLink. The feed gets you seen; the profile behind
        every reel is where people follow, shop, book and connect.
      </p>
      <div className="brl-cards">
        {ITEMS.map(({ icon: Icon, title, body }) => (
          <article key={title} className="brl-card">
            <span className="brl-card-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}