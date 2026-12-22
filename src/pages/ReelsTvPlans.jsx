import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, Check, Crown, MapPin, Sparkles, Star, UserCircle } from "lucide-react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import "@/components/reelstv/reelstv.css";

// The membership ladder as it is actually sold, with the gating rules stated
// plainly. Checkout is deliberately switched off: nothing here can take a
// payment, and no tier grants a badge by paying. Paid placements are
// admin-controlled inventory, so every one of them is a request, not a promise.

const TIERS = [
  {
    key: "viewer",
    name: "Viewer",
    icon: UserCircle,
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
    key: "creator",
    name: "Creator",
    icon: Star,
    price: "$0",
    cadence: "free",
    tone: "",
    features: [
      "Your BaddieLink profile",
      "Publish reels after review",
      "Links, shop and tips",
      "Bookings and profile analytics",
      "BaddieTap connected",
    ],
    action: { label: "Create your profile", to: "/register" },
    note: "Free to create. Every reel is reviewed before it reaches the public feed.",
  },
  {
    key: "verified",
    name: "Verified Baddie",
    icon: Sparkles,
    price: "$10.99",
    cadence: "per month",
    tone: "rtv-tier-hot",
    features: [
      "Identity verification review",
      "Verified badge on approval",
      "Everything in Creator",
      "Advanced reel and audience analytics",
    ],
    action: { label: "Request access", to: "/help" },
    note: "Verification needs human review plus identity and age checks. Paying never grants a badge on its own.",
  },
  {
    key: "featured",
    name: "Featured Baddie",
    icon: Crown,
    price: "$24.99",
    cadence: "per month",
    tone: "rtv-tier-gold",
    features: [
      "Everything in Verified Baddie",
      "Featured homepage placement",
      "Priority discovery placement",
      "Promotional opportunities",
    ],
    action: { label: "Request access", to: "/help" },
    note: "Placement depends on available inventory and team approval, and is always labelled as paid when it is sold.",
  },
  {
    key: "business",
    name: "Business",
    icon: Briefcase,
    price: "$49.99",
    cadence: "per month",
    tone: "",
    features: [
      "Business profile and links",
      "Business promotions in discovery",
      "Reel and profile analytics",
      "Sponsorship and collaboration inbox",
    ],
    action: { label: "Request access", to: "/help" },
    note: "Business promotions run only while approved inventory is open.",
  },
  {
    key: "city_sponsor",
    name: "City Sponsor",
    icon: MapPin,
    price: "$199",
    cadence: "per month",
    tone: "rtv-tier-gold",
    features: [
      "Sponsorship of one city page",
      "Business profile and links",
      "City placement, while inventory lasts",
      "Priority support",
    ],
    action: { label: "Talk to the team", to: "/help" },
    note: "One sponsor per city. Cities are offered only where a placement is genuinely open.",
  },
];

export default function ReelsTvPlans() {
  useSeoMeta({
    title: "Memberships | BaddieReels.tv",
    description:
      "BaddieReels.tv memberships: watch free, create a free creator profile, apply for Verified Baddie, Featured Baddie, Business or City Sponsor. Verification requires human approval plus identity and age checks.",
    siteName: "BaddieReels.tv",
    path: "/reels-tv/plans",
  });

  return (
    <div className="rtv">
      <ReelsTvNav />
      <main className="rtv-wrap rtv-page">
        <h1>Memberships</h1>
        <p className="rtv-page-lead">
          Watching is free and always will be. Creating a profile and publishing reels is free too. Paid tiers
          exist for verification, placement and business promotion — and every tier that carries a badge is
          approved by a person, not bought.
        </p>
        <p className="rtv-notice">
          Card payments are switched off right now. Nothing on this page can charge you: the tiers below are the
          planned plans, each paid tier is a request the team reviews, and checkout opens only once the payment
          processor and content policy are approved.
        </p>

        <div className="rtv-tiers">
          {TIERS.map((tier) => (
            <article key={tier.key} className={`rtv-tier ${tier.tone}`}>
              <p className="rtv-tier-name">
                <tier.icon size={14} aria-hidden="true" />{" "}{tier.name}
              </p>
              <p className="rtv-tier-price">{tier.price} <small>{tier.cadence}</small></p>
              <ul className="rtv-tier-list">
                {tier.features.map((feature) => (
                  <li key={feature}><Check size={13} aria-hidden="true" />{feature}</li>
                ))}
              </ul>
              <div className="rtv-tier-action">
                {tier.action.to ? (
                  <Link
                    to={tier.action.to}
                    className={`rtv-btn ${tier.key === "viewer" || tier.key === "creator" ? "rtv-btn-primary" : "rtv-btn-ghost"}`}
                  >
                    {tier.action.label}
                  </Link>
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
          {" "}<Link to="/dashboard" style={{ color: "#fa2d9b", fontWeight: 800 }}>Open your dashboard</Link>.
        </p>
      </main>
    </div>
  );
}