import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { truckerFooterGroups } from '@/lib/truckerHost';

// The BaddieTrucker footer: every page in the trucker page system, plus the
// shared account pages and the network destinations. No BaddieReels copy.
export default function TruckerFooter({ homePath, isPlural }) {
  const brand = isPlural ? 'BaddieTruckers' : 'BaddieTrucker';
  return (
    <footer className="btr-site-foot">
      <div className="btr-container">
        <div className="btr-foot-top">
          <div className="btr-foot-brand">
            <Link to={homePath} className="btr-brand">
              <Crown size={22} aria-hidden="true" />
              <span>Baddie<span>{isPlural ? 'Truckers' : 'Trucker'}</span><sup>™</sup></span>
            </Link>
            <p>The home for women in trucking. Drive. Connect. Learn. Grow.</p>
          </div>
          <div className="btr-foot-groups">
            {truckerFooterGroups().map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <p>{group.title}</p>
                {group.links.map((link) => (
                  <Link key={link.to} to={link.to}>{link.label}</Link>
                ))}
              </nav>
            ))}
          </div>
        </div>
        <div className="btr-foot-legal">
          <p>© {new Date().getFullYear()} {brand}. One Baddie account across BaddieLink, BaddieTap and BaddieReels.</p>
          <nav aria-label="Legal">
            <Link to="/help">Help</Link>
            <Link to="/privacy-policy">Privacy</Link>
            <Link to="/terms-of-use">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}