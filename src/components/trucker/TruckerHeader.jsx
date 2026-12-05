import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Crown } from 'lucide-react';
import { BaddieMenuTrigger } from '@/components/reelstv/shell/BaddieMenuContext';
import { truckerNavItems } from '@/lib/truckerHost';

// The BaddieTrucker header used by every trucker page: its own wordmark and
// trucking navigation on desktop, and the one shared Baddie menu button at every
// width (Home, Reels, Profile, BaddieLink, BaddieTap, Messages, Settings, Help).
export default function TruckerHeader({ user, homePath, isPlural }) {
  return (
    <header className="btr-nav">
      <div className="btr-container btr-nav-inner">
        <Link to={homePath} className="btr-brand">
          <Crown size={23} aria-hidden="true" />
          <span>Baddie<span>{isPlural ? 'Truckers' : 'Trucker'}</span><sup>™</sup></span>
        </Link>
        <div className="btr-nav-actions">
          <nav className="btr-nav-links" aria-label="BaddieTrucker navigation">
            {truckerNavItems().map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
              >
                {label}
              </NavLink>
            ))}
            <Link className="btr-nav-account" to={user ? '/dashboard' : '/login'}>
              {user ? 'My account' : 'Log in'}<ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </nav>
          <BaddieMenuTrigger className="btr-menu" />
        </div>
      </div>
    </header>
  );
}