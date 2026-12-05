import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerHero from '@/components/trucker/TruckerHero';
import TruckerConnect from '@/components/trucker/TruckerConnect';
import TruckerCards from '@/components/trucker/TruckerCards';
import TruckerCommunity from '@/components/trucker/TruckerCommunity';
import TruckerFinalCta from '@/components/trucker/TruckerFinalCta';
import TruckerMobileBar from '@/components/trucker/TruckerMobileBar';
import '@/components/trucker/trucker.css';

// The BaddieTrucker landing page inside the connected Baddie platform: one
// shared menu in the header, every action on a real BaddieLink, BaddieReels,
// BaddieTap or community route, and one account that carries across all of them.
export default function BaddieTrucker() {
  const { user } = useAuth();
  const accountPath = user ? '/dashboard' : '/register';
  const hostname = window.location.hostname.toLowerCase().replace(/^www\./, '');
  const isPlural = hostname === 'baddietruckers.com';
  const homePath = ['baddietrucker.com', 'baddietruckers.com'].includes(hostname) ? '/' : '/baddietrucker';

  // This route is its own page. It declares its own title, description, social
  // preview and canonical address, so it is never previewed as the generic
  // BaddieLink homepage.
  useSeoMeta({
    title: 'BaddieTruckers | Women in Trucking & Female Truck Drivers',
    description: 'BaddieTruckers connects women truck drivers and trucking professionals through digital profiles, community discovery, job and resource links, and creator AI profiles.',
    canonicalUrl: `${['baddietrucker.com', 'baddietruckers.com'].includes(hostname) ? window.location.origin : 'https://baddie.id'}/baddietrucker`,
    image: 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/30df9ce74_generated_image.png',
    imageAlt: 'BaddieTruckers: women in trucking',
    siteName: 'BaddieTruckers',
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
        <TruckerCommunity user={user} />
        <TruckerFinalCta user={user} accountPath={accountPath} />
      </main>

      <footer className="btr-container btr-footer">
        <Link className="btr-brand" to={homePath}>Baddie<span>{isPlural ? 'Truckers' : 'Trucker'}</span></Link>
        <p>Drive. Connect. Learn. Grow.</p>
        <nav aria-label="Footer">
          <Link to="/help">Help</Link>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms-of-use">Terms</Link>
        </nav>
      </footer>

      <TruckerMobileBar user={user} />
    </div>
  );
}