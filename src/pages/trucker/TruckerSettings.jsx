import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CreditCard, Link2, MessageSquare, Palette, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

// Every entry here opens the real settings surface that already exists on the
// account. This page is the trucker-branded index to them, not a second copy.
const SECTIONS = [
  { Icon: User, title: 'Profile, photo and bio', text: 'Name, photo, bio and the contact buttons on your profile.', to: '/dashboard' },
  { Icon: ShieldCheck, title: 'Discovery and privacy', text: 'Turn discovery on or off, opt into the trucking community, withdraw consent.', to: '/dashboard?tab=featured' },
  { Icon: Link2, title: 'Links', text: 'Add, reorder and edit the links on your BaddieLink profile.', to: '/dashboard?tab=links' },
  { Icon: Palette, title: 'Theme and layout', text: 'Colours, fonts, background and button style.', to: '/dashboard?tab=theme' },
  { Icon: CreditCard, title: 'Digital cards', text: 'Your BaddieTap cards, activation and tap products.', to: '/dashboard?tab=mycards' },
  { Icon: Sparkles, title: 'Membership and billing', text: 'Plan, invoices and the customer portal.', to: '/dashboard?tab=pro' },
  { Icon: MessageSquare, title: 'Messages', text: 'Conversations with other members.', to: '/messages' },
];

export default function TruckerSettings() {
  const { user } = useAuth();
  const brand = truckerBrandName();

  useSeoMeta({
    title: `Settings | ${brand}`,
    description: 'Manage your BaddieTrucker profile, discovery and privacy, links, theme, cards and billing.',
    canonicalUrl: truckerCanonical('/trucker/settings'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← BaddieTrucker home</Link>
            <p className="btr-kicker">YOUR ACCOUNT</p>
            <h1>Settings</h1>
            <p>
              {user?.full_name ? `Signed in as ${user.full_name}. ` : ''}
              Everything below is your one Baddie account, shared with BaddieLink, BaddieTap and BaddieReels.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to="/dashboard">
                Open my dashboard <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/help">Get help</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-settings-title">
          <div className="btr-container">
            <h2 id="trucker-settings-title" className="btr-settings-title">Manage your account</h2>
            <ul className="btr-settings-list">
              {SECTIONS.map(({ Icon, title, text, to }) => (
                <li key={title}>
                  <Link to={to} className="btr-setting-link">
                    <Icon size={20} aria-hidden="true" />
                    <span>
                      <strong>{title}</strong>
                      <small>{text}</small>
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="btr-discovery-note">
              Deleting your account is available at the bottom of the profile editor on your dashboard.
            </p>
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}