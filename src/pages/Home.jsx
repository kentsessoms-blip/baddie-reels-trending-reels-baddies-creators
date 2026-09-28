import React from "react";
import LandingHero from "@/components/home/LandingHero";
import CreatorSection from "@/components/home/CreatorSection";
import IdentityFeatures from "@/components/home/IdentityFeatures";
import VerifiedBand from "@/components/home/VerifiedBand";
import AudienceBand from "@/components/home/AudienceBand";
import FinalCTA from "@/components/home/FinalCTA";
import HomeFooter from "@/components/home/HomeFooter";

export default function Home() {
  return <div className="bt-landing"><main><LandingHero /><CreatorSection /><IdentityFeatures /><VerifiedBand /><AudienceBand /><FinalCTA /></main><HomeFooter /></div>;
}