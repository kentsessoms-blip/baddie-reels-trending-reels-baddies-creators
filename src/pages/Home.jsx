import React from "react";
import HomeNav from "@/components/home/HomeNav";
import HomeHero from "@/components/home/HomeHero";
import HomeCollageCarousel from "@/components/home/HomeCollageCarousel";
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
  return (
    <div className="bl-home">
      <HomeNav />
      <main>
        <HomeHero />
        <HomeCollageCarousel />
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