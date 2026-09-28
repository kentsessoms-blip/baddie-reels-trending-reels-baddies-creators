import React from "react";
import SouthAmericaNav from "@/components/southamerica/SouthAmericaNav";
import SouthAmericaHero from "@/components/southamerica/SouthAmericaHero";
import SouthAmericaExploreCountries from "@/components/southamerica/SouthAmericaExploreCountries";
import SouthAmericaCommunitySection from "@/components/southamerica/SouthAmericaCommunitySection";
import SouthAmericaCardShowcase from "@/components/southamerica/SouthAmericaCardShowcase";
import SouthAmericaFooter from "@/components/southamerica/SouthAmericaFooter";
import SouthAmericaSEO from "@/components/southamerica/SouthAmericaSEO";

export default function BaddiesSouthAmerica() {
  return (
    <div className="min-h-screen bg-[#070508] text-[#f7f5f3] selection:bg-[#ff27ad] selection:text-white font-sans">
      <SouthAmericaSEO />
      <SouthAmericaNav />
      <main>
        <SouthAmericaHero />
        <SouthAmericaExploreCountries />
        <SouthAmericaCommunitySection />
        <SouthAmericaCardShowcase />
      </main>
      <SouthAmericaFooter />
    </div>
  );
}