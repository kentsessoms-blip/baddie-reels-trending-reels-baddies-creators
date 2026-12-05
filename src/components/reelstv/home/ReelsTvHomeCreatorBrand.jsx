import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Your creator profile",
    body:
      "One canonical profile holds your bio, socials, contact options, reels, links, shop, memberships and tips. Every reel you publish, every tap and every link leads there.",
    label: "Create my profile",
    to: "/register",
  },
  {
    number: "02",
    title: "Take it from link to tap",
    body:
      "A BaddieTap card opens that same profile from one tap or scan, so the link you post and the card in your hand are never two different identities.",
    label: "Explore BaddieTap",
    to: "/tap",
  },
  {
    number: "03",
    title: "Already have a tap product?",
    body:
      "Register a compatible blank tag you already own, or manage your existing BaddieTap card from the same Baddie account you use for reels.",
    label: "Connect my tap",
    to: "/register-card",
  },
];

// Three numbered steps: profile, tap, existing card. Each one is a real route.
export default function ReelsTvHomeCreatorBrand() {
  return (
    <section className="rtvh-sec" id="brand" aria-labelledby="rtvh-brand-title">
      <p className="rtvh-kicker">Your brand, always with you.</p>
      <h2 id="rtvh-brand-title" className="rtvh-sec-title">
        Make every view <em>a connection.</em>
      </h2>
      <p className="rtvh-sec-lead">
        From a first reel to a full storefront, every creator gets the same clean stage and the same
        single identity: one account, one profile, one tap.
      </p>

      <div className="rtvh-steps">
        {STEPS.map((step) => (
          <article key={step.number} className="rtvh-step">
            <span className="rtvh-step-num">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <Link to={step.to} className="rtvh-step-link">
              {step.label} <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}