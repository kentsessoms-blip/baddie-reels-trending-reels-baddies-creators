import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import MembershipOffers, { useMembershipCatalog } from "@/components/membership/MembershipOffers";
import PremiumNav from "@/components/home/premium/PremiumNav";
import PremiumHero from "@/components/home/premium/PremiumHero";
import PremiumExplore from "@/components/home/premium/PremiumExplore";
import PremiumFeatures from "@/components/home/premium/PremiumFeatures";
import PremiumCta from "@/components/home/premium/PremiumCta";
import PremiumFooter from "@/components/home/premium/PremiumFooter";
import "@/components/home/premium/premium-home.css";

// The BaddieLink homepage: the premium layout — hero with the creator phone
// stage, the value strip, real opted-in creators, the six pillars, one closing
// call to action. Every control leads to a feature that already exists; no
// account, profile, Reel, subscription or payment data is touched here.
export default function Home() {
  const { catalog } = useMembershipCatalog();
  useEffect(() => { base44.analytics.track({ eventName: "homepage_viewed" }); }, []);

  return (
    <div className="pr-home">
      <PremiumNav />
      <main id="pr-home">
        <PremiumHero />
        <div className="pr-strip">
          <div className="pr-wrap">
            <span><b>∞</b> One creator account</span>
            <span><b>▶</b> Free to watch</span>
            <span><b>◈</b> Your creator website</span>
            <span><b>◎</b> Tap and connect</span>
          </div>
        </div>
        <PremiumFeatures />
        <PremiumExplore />
        <MembershipOffers catalog={catalog} />
        <PremiumCta />
      </main>
      <PremiumFooter />
    </div>
  );
}
