import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import useMobileLayout from "@/hooks/useMobileLayout";
import BaddieIdHome from "@/components/home/baddieid/BaddieIdHome";
import { trackEvent } from "@/lib/track";
import PremiumNav from "@/components/home/premium/PremiumNav";
import MemberAvatarRail from "@/components/profile/rail/MemberAvatarRail";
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
  useEffect(() => { trackEvent("homepage_viewed"); }, []);
  const { pathname } = useLocation();
  const phone = useMobileLayout(767);
  const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
  const referenceHome = phone && /^\/(home\/?)?$/i.test(pathname) && !["baddielink.me", "baddielink.base44.app"].includes(host);
  return (
    <div className="pr-home">
      {referenceHome ? <BaddieIdHome /> : <PremiumNav />}
      <main id="pr-home">
        {!referenceHome && <MemberAvatarRail />}
        <PremiumHero showDemo={!referenceHome} />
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
        <PremiumCta />
      </main>
      <PremiumFooter />
    </div>
  );
}