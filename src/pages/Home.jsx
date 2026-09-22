import React from "react";
import HomeNav from "@/components/home/HomeNav";
import LandingHero from "@/components/home/LandingHero";
import FeatureStrip from "@/components/home/FeatureStrip";
import CreatorSection from "@/components/home/CreatorSection";
import ProductBand from "@/components/home/ProductBand";
import CommunityBand from "@/components/home/CommunityBand";
import HomeFooter from "@/components/home/HomeFooter";
import CardGallery from "@/components/CardGallery";

export default function Home() {
  return <div className="bt-landing"><HomeNav /><main><LandingHero /><FeatureStrip /><CreatorSection /><ProductBand /><div id="gallery"><CardGallery /></div><CommunityBand /></main><HomeFooter /></div>;
}