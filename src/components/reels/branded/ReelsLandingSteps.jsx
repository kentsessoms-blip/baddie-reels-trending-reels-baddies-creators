import React from "react";
import { Link } from "react-router-dom";

const STEPS = [
  {
    title: "Create your BaddieLink",
    body: "One free profile for your links, socials, store and AI. It is what every reel points back to.",
  },
  {
    title: "Add your reel",
    body: "Reel posting is part of Premium. Upload a video or paste a TikTok, Instagram or YouTube link.",
  },
  {
    title: "Tap In",
    body: "Once it clears review, your reel joins the feed and every viewer can tap straight through to you.",
  },
];

const CATEGORIES = [
  "Music", "Dance", "Comedy", "Fashion", "Beauty", "Fitness",
  "Food", "Nightlife", "HBCU", "Trucks", "Travel",
];

export default function ReelsLandingSteps() {
  return (
    <section className="brl-section">
      <p className="brl-kicker">How it works</p>
      <h2 className="brl-h2">Three steps to your first reel.</h2>
      <ol className="brl-steps">
        {STEPS.map((step, index) => (
          <li key={step.title} className="brl-step">
            <span className="brl-step-num" aria-hidden="true">{index + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="brl-catblock">
        <p className="brl-kicker">Browse by category</p>
        <div className="brl-chips">
          {CATEGORIES.map((category) => (
            <Link key={category} to="/reels" className="brl-chip">{category}</Link>
          ))}
        </div>
      </div>
    </section>
  );
}