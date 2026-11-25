import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, ArrowUpRight, Smartphone, CreditCard, QrCode, Truck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHero, { truckerArtwork } from '@/components/trucker/TruckerHero';
import TruckerCommunity from '@/components/trucker/TruckerCommunity';
import TruckerConnect from '@/components/trucker/TruckerConnect';
import MobileNav from '@/components/nav/MobileNav';
import '@/components/trucker/trucker.css';

// Same destinations as the desktop header, Home first. Privacy and Terms stay
// in the footer.
const TRUCKER_MENU = [
  ['Home', '/'],
  ['Digital cards', '/#cards'],
  ['Community', '/#community'],
  ['Register', '/register'],
  ['Log in', '/login'],
];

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
  return <div className="btr-page"><header className="btr-nav"><div className="btr-container btr-nav-inner"><Link to={homePath} className="btr-brand"><Crown size={23} /><span>Baddie<span>{isPlural ? 'Truckers' : 'Trucker'}</span><sup>™</sup></span></Link><nav aria-label="BaddieTrucker navigation"><a href="#cards">Digital cards</a><a href="#community">Community</a><Link className="btr-nav-account" to={user ? '/dashboard' : '/login'}>{user ? 'My account' : 'Log in'}<ArrowUpRight size={16} /></Link><MobileNav triggerClassName="btr-menu" links={TRUCKER_MENU} showAccount={false} brand={<span>Baddie<em>{isPlural ? 'Truckers' : 'Trucker'}</em><sup>™</sup></span>} /></nav></div></header>
    <main><TruckerHero accountPath={accountPath} /><div className="btr-road-strip"><div className="btr-container"><Truck size={24} /><span>DRIVE</span><i /> <span>CONNECT</span><i /><span>LEARN</span><i /><span>GROW</span></div></div>
    <TruckerConnect user={user} />
    <section id="cards" className="btr-section"><div className="btr-container"><div className="btr-section-heading"><p className="btr-kicker">YOUR BUSINESS. ALWAYS RIDING WITH YOU.</p><h2>Make every stop<br />a <em>connection.</em></h2><p>From female owner operators and company drivers to women-owned trucking companies, every business has a story. Share yours without losing touch when the road takes you somewhere new.</p></div><div className="btr-card-grid">{[
      { Icon: Smartphone, number: '01', title: 'Your digital business card', text: 'Your name, business links and contact options in one profile you can update as your journey grows.', path: accountPath, cta: user ? 'Manage my profile' : 'Create my profile' },
      { Icon: CreditCard, number: '02', title: 'Take it from link to tap', text: 'Explore BaddieTap cards and available tap products, with your existing profile at the other end.', path: '/tap', cta: 'Explore tap products' },
      { Icon: QrCode, number: '03', title: 'Already have a tap product?', text: 'Register a compatible blank tag you own, or manage your existing BaddieTap from the same account.', path: user ? '/my-tap' : '/register-card', cta: 'Connect my tap' }
    ].map(({ Icon, number, title, text, path, cta }) => <article key={number}><div className="btr-card-top"><Icon size={28} /><span>{number}</span></div><h3>{title}</h3><p>{text}</p><Link to={path}>{cta}<ArrowUpRight size={19} /></Link></article>)}</div></div></section>
    <TruckerCommunity user={user} />
    <section className="btr-section btr-final"><div className="btr-container"><Crown size={34} /><p className="btr-kicker">NOT JUST A DRIVER. A WHOLE BRAND.</p><h2>The road is yours.<br /><em>Make your mark.</em></h2><Link className="btr-button btr-button-pink" to={accountPath}>{user ? 'Open my dashboard' : 'Create my free profile'}<ArrowUpRight size={20} /></Link><p>One BaddieTap account. Every connection.</p></div></section></main>
    <footer className="btr-container btr-footer"><Link className="btr-brand" to={homePath}>Baddie<span>{isPlural ? 'Truckers' : 'Trucker'}</span></Link><p>Drive. Connect. Learn. Grow.</p><nav><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>
  </div>;
}