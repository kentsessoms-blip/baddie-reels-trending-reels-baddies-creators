import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import TruckerMemberFeed from '@/components/trucker/TruckerMemberFeed';
import { isTruckerHost, truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'Discover women in trucking on BaddieTrucker: female drivers, owner-operators and trucking businesses who opted in to be found, each with a BaddieLink profile and BaddieTap identity.';

// BaddieTrucker discovery: only real members who opted into discovery and the
// trucking community, approved by the team. No invented profiles, followers or
// statistics anywhere on this page.
export default function TruckerDiscover() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const joinPath = user ? '/dashboard?tab=featured' : '/register?returnTo=%2Fdashboard%3Ftab%3Dfeatured';

  useSeoMeta({
    title: `Discover Women in Trucking | ${brand}`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/discover'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← BaddieTrucker home</Link>
            <p className="btr-kicker">SAME ROAD. YOUR OWN LANE.</p>
            <h1>Discover women in <em>trucking.</em></h1>
            <p>
              Drivers, owner-operators and trucking businesses who chose to be listed. Every profile opens the same
              BaddieLink and BaddieTap identity the member manages, and only what she released is ever shown.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to={joinPath}>
                Join the road crew <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/trucker/baddielink">What is a BaddieLink?</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-discover-title">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-discover-title">The <em>road crew.</em></h2>
              <p>
                Discovery is opt-in only. A profile appears here after the member turns on discovery, confirms the
                trucking community, and the team approves the listing.
              </p>
            </div>
            <TruckerMemberFeed limit={24} />
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}