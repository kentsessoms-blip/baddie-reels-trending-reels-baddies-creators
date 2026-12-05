import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Crown } from 'lucide-react';
import { BaddieMenuTrigger } from '@/components/reelstv/shell/BaddieMenuContext';

// The BaddieTrucker header: its own wordmark and two in-page anchors on desktop,
// and the one shared Baddie menu button at every width. The menu is the platform
// navigation (Home, Reels, Profile, BaddieLink, BaddieTap, Messages, Settings,
// Help), so this page never carries a second, different link list.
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
            <a href="#cards">Digital cards</a>
            <a href="#community">Community</a>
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