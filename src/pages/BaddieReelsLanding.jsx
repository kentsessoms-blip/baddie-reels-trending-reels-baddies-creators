import React from "react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { canonicalFor } from "@/lib/canonical";
import ReelsLandingNav from "@/components/reels/branded/ReelsLandingNav";
import ReelsLandingHero from "@/components/reels/branded/ReelsLandingHero";
import ReelsLandingFeatures from "@/components/reels/branded/ReelsLandingFeatures";
import ReelsLandingSteps from "@/components/reels/branded/ReelsLandingSteps";
import ReelsLandingClosing from "@/components/reels/branded/ReelsLandingClosing";
import "@/components/reels/branded/reels-landing.css";

const TITLE = "Baddie Reels | Watch, Post & Tap In";
const DESCRIPTION =
  "Baddie Reels is the short-video side of BaddieLink: watch reels from women creators of every background, post your own, and let every video lead back to your profile, links and store.";

// Baddie Reels landing page, reached at /baddiereels on every host.
export default function BaddieReelsLanding() {
  useSeoMeta({
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Baddie Reels",
    canonicalUrl: canonicalFor("/baddiereels"),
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