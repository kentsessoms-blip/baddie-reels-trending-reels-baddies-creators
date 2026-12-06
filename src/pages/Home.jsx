import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import HomeNav from "@/components/home/HomeNav";
import HomeHero from "@/components/home/HomeHero";
import HomeValue from "@/components/home/HomeValue";
import HomeProducts from "@/components/home/HomeProducts";
import HomeCreators from "@/components/home/HomeCreators";
import HomeCreatorCta from "@/components/home/HomeCreatorCta";
import HomeFooter from "@/components/home/HomeFooter";
import "@/components/home/blhome.css";

// The BaddieLink homepage: one header, one hero, the three-step value, the
// connected products, real member profiles and a single creator CTA. BaddieReels,
// BaddieTap, shop, tips and Jasmine are presented as products inside the same
// Baddie account, never as replacements for this page.
export default function Home() {
  useEffect(() => { base44.analytics.track({ eventName: "homepage_viewed" }); }, []);

  return (
    <div className="bl-home blh-page">
      <HomeNav />
      <main>
        <HomeHero />
        <HomeValue />
        <HomeProducts />
        <HomeCreators />
        <HomeCreatorCta />
      </main>
      <HomeFooter />
    </div>
  );
}