import React from "react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsLandingNav from "@/components/reels/branded/ReelsLandingNav";
import ReelsLandingHero from "@/components/reels/branded/ReelsLandingHero";
import ReelsLandingFeatures from "@/components/reels/branded/ReelsLandingFeatures";
import ReelsLandingSteps from "@/components/reels/branded/ReelsLandingSteps";
import ReelsLandingClosing from "@/components/reels/branded/ReelsLandingClosing";
import "@/components/reels/branded/reels-landing.css";

const TITLE = "Baddie Reels | Watch, Post & Tap In";
const DESCRIPTION =
  "Baddie Reels is the short-video side of BaddieLink: watch reels from Baddie creators, post your own, and let every video lead back to your profile, links and store.";

// baddiereels.com — the Baddie Reels landing page.
//
// DomainHomepage renders this at "/" for the reels host, and /baddiereels renders
// the same page on every other host so it can be previewed and linked to.
export default function BaddieReelsLanding() {
  const onReelsDomain =
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().replace(/^www\./, "").startsWith("baddiereels");

  useSeoMeta({
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Baddie Reels",
    canonicalUrl: onReelsDomain
      ? "https://baddiereels.com/"
      : `${window.location.origin}/baddiereels`,
  });

  return (
    <div className="brl-page">
      <ReelsLandingNav />
      <ReelsLandingHero />
      <ReelsLandingFeatures />
      <ReelsLandingSteps />
      <ReelsLandingClosing />
    </div>
  );
}