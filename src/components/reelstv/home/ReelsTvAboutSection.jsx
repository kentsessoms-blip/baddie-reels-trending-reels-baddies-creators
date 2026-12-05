import React from "react";
import { Link } from "react-router-dom";

const SECTIONS = [
  {
    title: "Who it's for",
    body:
      "Women creators of every background, size and following. BaddieReels is built so a first reel and a hundredth get the same clean stage, and every creator links back to their own profile.",
  },
  {
    title: "Free to watch",
    body:
      "Watching costs nothing and needs no account. Every reel is reviewed before it goes live, and the play counts you see are real plays — no profile, follower count, tip or verification badge is ever invented.",
  },
  {
    title: "One profile, everywhere",
    body:
      "BaddieReels sits inside the BaddieLink network, so the same profile that holds your reels also holds your links, your tap card and your creator page.",
  },
];

// The long explanation, folded away. Three short answers, closed by default.
export default function ReelsTvAboutSection() {
  return (
    <section className="rtvh-about" id="about" aria-labelledby="rtvh-about-title">
      <h2 id="rtvh-about-title" className="rtvh-about-title">About BaddieReels</h2>
      {SECTIONS.map((item) => (
        <details key={item.title} className="rtvh-about-item">
          <summary>{item.title}</summary>
          <p>{item.body}</p>
        </details>
      ))}
      <p className="rtvh-about-links">
        <Link to="/reels-tv/plans">Memberships</Link>
        <Link to="/community-guidelines">Community Guidelines</Link>
        <Link to="/reels-tv/places">Baddies Worldwide</Link>
      </p>
    </section>
  );
}