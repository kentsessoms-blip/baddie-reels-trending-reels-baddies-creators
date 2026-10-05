import React from 'react';
import { Link } from 'react-router-dom';
export default function HBCUFooter() {
 return <footer className="hb-footer"><div><strong>HBCU Baddies</strong><p>Campus. Culture. Confidence. Your Link.</p></div><nav aria-label="Footer"><Link to="/">BaddieLink</Link><Link to="/pricing">Pricing</Link><Link to="/help">Help & Support</Link><Link to="/login">Log in</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>;
}