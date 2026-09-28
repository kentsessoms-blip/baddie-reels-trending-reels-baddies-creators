import React from "react";
import EuropeNav from "@/components/europe/EuropeNav";
import EuropeHero from "@/components/europe/EuropeHero";
import EuropeExploreCountries from "@/components/europe/EuropeExploreCountries";
import EuropeCommunitySection from "@/components/europe/EuropeCommunitySection";
import EuropeCardShowcase from "@/components/europe/EuropeCardShowcase";
import EuropeFooter from "@/components/europe/EuropeFooter";
import EuropeSEO from "@/components/europe/EuropeSEO";

export default function BaddiesEurope() {
  return (
    <div className="min-h-screen bg-[#070508] text-[#f7f5f3] selection:bg-[#ff27ad] selection:text-white font-sans">
      <EuropeSEO />
      <EuropeNav />
      <main>
        {/* 1. Hero Section matching mockup with Paris backdrop & model */}
        <EuropeHero />
        
        {/* 2. Explore Europe with 6 Country Cards on Light Contrast Background */}
        <EuropeExploreCountries />
        
        {/* 3. About Us: A Global Creator Community in Europe with 5 Pillars */}
        <EuropeCommunitySection />
        
        {/* 4. Introducing The BaddieLink Europe Card & Sophie Mobile Profile */}
        <EuropeCardShowcase />
      </main>
      <EuropeFooter />
    </div>
  );
}