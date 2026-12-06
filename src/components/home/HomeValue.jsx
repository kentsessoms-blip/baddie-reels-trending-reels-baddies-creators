import React from "react";

const STEPS = [
  {
    title: "Build your profile",
    body: "Photo, bio and every link in one place: socials, store, bookings and the ways you want to be reached.",
  },
  {
    title: "Share one link",
    body: "One handle for your bio, your stories, your card and your QR code. Change it later and everything you already shared follows.",
  },
  {
    title: "Turn attention into connection",
    body: "Followers, messages, tips, shop and bookings run through the same profile, so a tap becomes a real conversation.",
  },
];

// The three-part value section: what a BaddieLink actually does.
export default function HomeValue() {
  return (
    <section className="blh-section" id="how-it-works" aria-labelledby="blh-value-title">
      <div className="blh-shell">
        <header className="blh-section-head">
          <p className="blh-kicker">How it works</p>
          <h2 id="blh-value-title" className="blh-h2">Built to be the only link you share.</h2>
          <p className="blh-sub">Three steps from a blank page to a profile that holds everything you do.</p>
        </header>
        <ol className="blh-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="blh-step">
              <span className="blh-step-num">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}