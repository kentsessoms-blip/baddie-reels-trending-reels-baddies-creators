import React from "react";
import EuropeNav from "@/components/europe/EuropeNav";
import EuropeHero from "@/components/europe/EuropeHero";
import EuropeCityHubs from "@/components/europe/EuropeCityHubs";
import EuropeCreatorCards from "@/components/europe/EuropeCreatorCards";
import EuropeBaddieGallery from "@/components/europe/EuropeBaddieGallery";
import EuropePerks from "@/components/europe/EuropePerks";
import EuropeCardEdition from "@/components/europe/EuropeCardEdition";
import EuropeFaq from "@/components/europe/EuropeFaq";
import EuropeFooter from "@/components/europe/EuropeFooter";

export default function BaddiesEurope() {
  return (
    <div className="min-h-screen bg-[#090608] text-[#f7f5f3] selection:bg-[#e5989b] selection:text-[#140a10]">
      <EuropeNav />
      <main>
        <EuropeHero />
        <EuropeCityHubs />
        <EuropeCreatorCards />
        <EuropeBaddieGallery />
        <EuropePerks />
        <EuropeCardEdition />
        <EuropeFaq />
      </main>
      <EuropeFooter />
    </div>
  );
}