import React from 'react';
import { Link } from 'react-router-dom';

// Phones only: one clear action that follows the reader down the page. It sits
// above the app's bottom tab bar, and the page reserves room for it so nothing
// underneath is covered.
export default function TruckerMobileBar({ user }) {
  const to = user ? '/dashboard' : '/register';
  return (
    <div className="btr-mobile-bar">
      <Link className="btr-button btr-button-pink btr-mobile-bar-cta" to={to}>
        {user ? 'Open my dashboard' : 'Create my BaddieLink'}
      </Link>
      <Link className="btr-mobile-bar-link" to="/reels">Reels</Link>
    </div>
  );
}