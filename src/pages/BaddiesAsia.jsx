import React from "react";
import AsiaNav from "@/components/asia/AsiaNav";
import AsiaHero from "@/components/asia/AsiaHero";
import AsiaExploreCountries from "@/components/asia/AsiaExploreCountries";
import AsiaCommunitySection from "@/components/asia/AsiaCommunitySection";
import AsiaCardShowcase from "@/components/asia/AsiaCardShowcase";
import AsiaFooter from "@/components/asia/AsiaFooter";
import AsiaSEO from "@/components/asia/AsiaSEO";

export default function BaddiesAsia() {
  return (
    <div className="min-h-screen bg-[#070508] text-[#f7f5f3] selection:bg-[#ff27ad] selection:text-white font-sans">
      <AsiaSEO />
      <AsiaNav />
      <main>
        <AsiaHero />
        <AsiaExploreCountries />
        <AsiaCommunitySection />
        <AsiaCardShowcase />
      </main>
      <AsiaFooter />
    </div>
  );
}