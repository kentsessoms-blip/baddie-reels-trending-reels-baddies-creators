import React from "react";
import HomeNav from "@/components/home/HomeNav";
import HomeHero from "@/components/home/HomeHero";
import HomeHowItWorks from "@/components/home/HomeHowItWorks";
import HomeFeaturePreview from "@/components/home/HomeFeaturePreview";
import HomePricingComparison from "@/components/home/HomePricingComparison";
import HomeTapOffer from "@/components/home/HomeTapOffer";
import HomeFaq from "@/components/home/HomeFaq";
import HomeFooter from "@/components/home/HomeFooter";

export default function Home() {
  return (
    <div className="bt-landing">
      <HomeNav />
      <main>
        <HomeHero />
        <HomeHowItWorks />
        <HomeFeaturePreview />
        <HomePricingComparison />
        <HomeTapOffer />
        <HomeFaq />
      </main>
      <HomeFooter />
    </div>
  );
}