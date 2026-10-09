import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import HomeNav from "@/components/home/HomeNav";
import HomeHero from "@/components/home/HomeHero";
import HomeCollageCarousel from "@/components/home/HomeCollageCarousel";
import HomeDemoProfiles from "@/components/home/HomeDemoProfiles";
import ProfileShowcase from "@/components/home/ProfileShowcase";
import HomeShareWays from "@/components/home/HomeShareWays";
import HomeAiShorts from "@/components/home/HomeAiShorts";
import HomePricingComparison from "@/components/home/HomePricingComparison";
import HomeTapOffer from "@/components/home/HomeTapOffer";
import HomeFaq from "@/components/home/HomeFaq";
import HomeFooter from "@/components/home/HomeFooter";

// BaddieLink-first landing. Opt-in discovery feeds are intentionally not on
// the marketing homepage (they stay on their own regional routes) so empty
// feeds never fill the page.
export default function Home() {
  useEffect(() => { base44.analytics.track({ eventName: "homepage_viewed" }); }, []);
  return (
    <div className="bl-home">
      <HomeNav />
      <main>
        <HomeHero />
        <HomeCollageCarousel />
        <HomeDemoProfiles />
        <ProfileShowcase />
        <HomeShareWays />
        <HomeAiShorts />
        <HomePricingComparison />
        <HomeTapOffer />
        <HomeFaq />
      </main>
      <HomeFooter />
    </div>
  );
}