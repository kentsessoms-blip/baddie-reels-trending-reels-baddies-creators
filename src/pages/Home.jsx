import React from "react";
import HomeNav from "@/components/home/HomeNav";
import LandingHero from "@/components/home/LandingHero";
import CreatorSection from "@/components/home/CreatorSection";
import IdentityFeatures from "@/components/home/IdentityFeatures";
import VerifiedBand from "@/components/home/VerifiedBand";
import AudienceBand from "@/components/home/AudienceBand";
import FinalCTA from "@/components/home/FinalCTA";
import HomeFooter from "@/components/home/HomeFooter";
import HowItWorks from "@/components/home/HowItWorks";
import CardGallery from "@/components/CardGallery";

export default function Home() {
  return <div className="bt-landing"><HomeNav /><main><LandingHero /><HowItWorks /><CardGallery /><CreatorSection /><IdentityFeatures /><VerifiedBand /><AudienceBand /><FinalCTA /></main><HomeFooter /></div>;
}