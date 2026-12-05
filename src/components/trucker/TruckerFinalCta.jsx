import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Crown, Sparkles } from 'lucide-react';

// The closing call to action. Ask Jasmine opens the same assistant the shared
// menu and the floating launcher open, so there is only ever one Baddie AI.
const askJasmine = () => window.dispatchEvent(new CustomEvent('open-joslyn', { detail: {} }));

export default function TruckerFinalCta({ user, accountPath }) {
  return (
    <section className="btr-section btr-final">
      <div className="btr-container">
        <Crown size={34} aria-hidden="true" />
        <p className="btr-kicker">NOT JUST A DRIVER. A WHOLE BRAND.</p>
        <h2>The road is yours.<br /><em>Make your mark.</em></h2>
        <div className="btr-final-actions">
          <Link className="btr-button btr-button-pink" to={accountPath}>
            {user ? 'Open my dashboard' : 'Create my free profile'}<ArrowUpRight size={20} aria-hidden="true" />
          </Link>
          <button type="button" className="btr-button btr-button-ai" onClick={askJasmine}>
            <Sparkles size={18} aria-hidden="true" /> Ask Jasmine
          </button>
        </div>
        <p>One BaddieTap account. Every connection.</p>
      </div>
    </section>
  );
}