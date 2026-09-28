import React from "react";
import AfricaNav from "@/components/africa/AfricaNav";
import AfricaHero from "@/components/africa/AfricaHero";
import AfricaExploreCountries from "@/components/africa/AfricaExploreCountries";
import AfricaRegions from "@/components/africa/AfricaRegions";
import AfricaCommunitySection from "@/components/africa/AfricaCommunitySection";
import AfricaCardShowcase from "@/components/africa/AfricaCardShowcase";
import AfricaFooter from "@/components/africa/AfricaFooter";
import AfricaSEO from "@/components/africa/AfricaSEO";

export default function BaddiesAfrica() {
  return (
    <div className="min-h-screen bg-[#070508] text-[#f7f5f3] selection:bg-[#ff27ad] selection:text-white font-sans">
      <AfricaSEO />
      <AfricaNav />
      <main>
        {/* 1. Hero Section matching mockup with editorial backdrop & model */}
        <AfricaHero />
        
        {/* 2. Explore Africa with Country Cards on Light Contrast Background */}
        <AfricaExploreCountries />
        <AfricaRegions />
        
        {/* 3. About Us: A Global Creator Community in Africa with 5 Pillars */}
        <AfricaCommunitySection />
        
        {/* 4. Introducing The BaddieLink Africa Card & Amara Mobile Profile */}
        <AfricaCardShowcase />
      </main>
      <AfricaFooter />
    </div>
  );
}