import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Link2, Nfc, QrCode, Share2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import TruckerMemberFeed from '@/components/trucker/TruckerMemberFeed';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'One BaddieLink for women in trucking: your business, socials, contact and digital card behind one link, one scan, one tap.';

const FEATURES = [
  { Icon: Link2, title: 'One link, every stop', text: 'Your business, socials, store and contact details on a single profile you update from the cab.' },
  { Icon: Nfc, title: 'Card and profile are the same', text: 'A BaddieTap card opens the exact profile you edit, so the card never goes out of date.' },
  { Icon: QrCode, title: 'Share without an app', text: 'Anyone can open your profile from a QR code, a text or a link. No download, no account needed to view.' },
  { Icon: Share2, title: 'Findable when you choose', text: 'Turn on discovery and trucking community listing to be found by other women in trucking.' },
];

export default function TruckerBaddieLink() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const accountPath = user ? '/dashboard' : '/register';

  useSeoMeta({
    title: `BaddieLink for Women in Trucking | ${brand}`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/baddielink'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← BaddieTrucker home</Link>
            <p className="btr-kicker">YOUR BUSINESS, ALWAYS RIDING WITH YOU</p>
            <h1>One link that works <em>at every stop.</em></h1>
            <p>
              A BaddieLink profile is the page behind your BaddieTap card, your QR code and your share link. Build it
              once, keep it current, and hand it over at the shipper, the yard or the truck stop.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to={accountPath}>
                {user ? 'Open my BaddieLink' : 'Create my free profile'} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/tap">See the digital cards</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-link-features">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-link-features">What your link <em>does.</em></h2>
            </div>
            <div className="btr-support-band">
              {FEATURES.map(({ Icon, title, text }) => (
                <article key={title} className="btr-support-card btr-support-card-static">
                  <Icon size={24} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="btr-section btr-section-alt" aria-labelledby="trucker-link-members">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-link-members">Real BaddieTrucker profiles</h2>
              <p>Members who opted in to discovery and the trucking community. Each card opens her full profile.</p>
            </div>
            <TruckerMemberFeed limit={6} />
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}