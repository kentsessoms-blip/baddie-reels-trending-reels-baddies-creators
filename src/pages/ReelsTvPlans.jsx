import React from "react";
import { Link } from "react-router-dom";
import { Check, Crown, Sparkles } from "lucide-react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import "@/components/reelstv/reelstv.css";

// Membership tiers are presented here exactly as they are defined, with the
// gating rules stated plainly. Checkout is deliberately switched off: nothing on
// this page can take a payment, and no tier is granted by paying alone.

const TIERS = [
  {
    key: "free",
    name: "Free Viewer",
    price: "$0",
    cadence: "always free",
    tone: "",
    features: [
      "Watch every public reel",
      "Follow creators",
      "Like and comment",
      "Save and share videos",
    ],
    action: { label: "Start watching", to: "/reels" },
    note: "No account needed to watch public reels.",
  },
  {
    key: "verified",
    name: "Verified Baddie",
    price: "$10.99",
    cadence: "per month",
    tone: "rtv-tier-hot",
    features: [
      "Creator verification review",
      "Publish reels after approval",
      "Creator profile",
      "Creator analytics",
      "Social media links",
      "BaddieLink integration",
    ],
    action: { label: "Checkout not enabled", to: null },
    note: "Verification needs human approval plus identity and age checks. Paying never grants a badge on its own.",
  },
  {
    key: "featured",
    name: "Featured Baddie",
    price: "$24.99",
    cadence: "per month",
    tone: "rtv-tier-gold",
    features: [
      "Everything in Verified Baddie",
      "Featured homepage placement",
      "Priority discovery placement",
      "Advanced analytics",
      "Promotional opportunities",
    ],
    action: { label: "Checkout not enabled", to: null },
    note: "Featured placement is always labelled as paid placement when it is sold.",
  },
];

export default function ReelsTvPlans() {
  useSeoMeta({
    title: "Memberships | BaddieReels.tv",
    description:
      "BaddieReels.tv memberships: watch free, apply to become a Verified Baddie creator, or take a Featured Baddie placement. Verification requires human approval plus identity and age checks.",
    siteName: "BaddieReels.tv",
    path: "/reels-tv/plans",
  });

  return (
    <div className="rtv">
      <ReelsTvNav />
      <main className="rtv-wrap rtv-page">
        <h1>Memberships</h1>
        <p className="rtv-page-lead">
          Watching is free and always will be. Creator tiers exist so the people posting reels can build a
          profile and get discovered — and every tier that carries a badge is approved by a person, not bought.
        </p>
        <p className="rtv-notice">
          Card payments are switched off right now. Nothing on this page can charge you: the tiers below are the
          live plans, and checkout opens only once the payment processor and content policy are approved.
        </p>

        <div className="rtv-tiers">
          {TIERS.map((tier) => (
            <article key={tier.key} className={`rtv-tier ${tier.tone}`}>
              <p className="rtv-tier-name">
                {tier.key === "featured" ? <Crown size={14} aria-hidden="true" /> : tier.key === "verified" ? <Sparkles size={14} aria-hidden="true" /> : null}
                {" "}{tier.name}
              </p>
              <p className="rtv-tier-price">{tier.price} <small>{tier.cadence}</small></p>
              <ul className="rtv-tier-list">
                {tier.features.map((feature) => (
                  <li key={feature}><Check size={13} aria-hidden="true" />{feature}</li>
                ))}
              </ul>
              <div className="rtv-tier-action">
                {tier.action.to ? (
                  <Link to={tier.action.to} className="rtv-btn rtv-btn-primary">{tier.action.label}</Link>
                ) : (
                  <button type="button" className="rtv-btn rtv-btn-ghost" disabled>{tier.action.label}</button>
                )}
              </div>
              <p className="rtv-tier-note">{tier.note}</p>
            </article>
          ))}
        </div>

        <p className="rtv-page-lead" style={{ marginTop: 22 }}>
          Already have a creator profile? Verification requests are reviewed in your dashboard.
          {" "}<Link to="/dashboard" style={{ color: "#ff1493", fontWeight: 800 }}>Open your dashboard</Link>.
        </p>
      </main>
    </div>
  );
}