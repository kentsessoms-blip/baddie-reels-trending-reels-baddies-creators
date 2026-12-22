import React, { useEffect } from 'react';
import { Truck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerHero from '@/components/trucker/TruckerHero';
import TruckerConnect from '@/components/trucker/TruckerConnect';
import TruckerCards from '@/components/trucker/TruckerCards';
import TruckerSupportBand from '@/components/trucker/TruckerSupportBand';
import TruckerCommunity from '@/components/trucker/TruckerCommunity';
import TruckerFinalCta from '@/components/trucker/TruckerFinalCta';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import TruckerMobileBar from '@/components/trucker/TruckerMobileBar';
import { isTruckerHost, truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

// The BaddieTrucker home. On baddietrucker.com this is the site root; everywhere
// else it is the network landing route at /baddietrucker. It is never the
// BaddieReels home: its own hero, trucking sections, real opt-in members, its own
// navigation and footer, and the one shared Baddie menu on top.
export default function BaddieTrucker() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const isPlural = brand === 'BaddieTruckers';
  const accountPath = user ? '/dashboard' : '/register';
  const homePath = truckerHomePath();
  const onOwnDomain = isTruckerHost();

  // This page declares its own title, description, social preview and canonical
  // address. On its own domain the canonical is the domain itself, so the trucker
  // site is never presented to search engines as a duplicate of BaddieReels.
  useSeoMeta({
    title: "BaddieTrucker | Link in Bio & Reels for Women in Trucking",
    description: "Create your link-in-bio page, share trucking reels, grow your following and connect with women in trucking. One link. All your content. Your trucking lifestyle.",
    canonicalUrl: truckerCanonical(onOwnDomain ? '/' : '/baddietrucker'),
    image: 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/30df9ce74_generated_image.png',
    imageAlt: `${brand}: women in trucking`,
    siteName: brand,
  });

  // The fixed phone action bar sits above the app's bottom tabs; the floating
  // assistant moves up out of its way while this page is mounted.
  useEffect(() => {
    document.body.classList.add('btr-fixed-bar');
    return () => document.body.classList.remove('btr-fixed-bar');
  }, []);

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={homePath} isPlural={isPlural} />

      <main>
        <TruckerHero accountPath={accountPath} />

        <div className="btr-road-strip">
          <div className="btr-container">
            <Truck size={24} aria-hidden="true" />
            <span>DRIVE</span><i /><span>CONNECT</span><i /><span>LEARN</span><i /><span>GROW</span>
          </div>
        </div>

        <TruckerConnect user={user} />
        <TruckerCards user={user} accountPath={accountPath} />
        <TruckerSupportBand />
        <TruckerCommunity user={user} />
        <TruckerFinalCta user={user} accountPath={accountPath} />
      </main>

      <TruckerFooter homePath={homePath} isPlural={isPlural} />

      <TruckerMobileBar user={user} />
    </div>
  );
}