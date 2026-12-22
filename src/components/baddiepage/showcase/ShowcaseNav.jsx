import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag } from 'lucide-react';
import BaddieBrand from '@/components/brand/BaddieBrand';
export default function ShowcaseNav({ accountPath, onBag, onDiscover }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  return <header className="bps-nav"><div className="bps-nav-inner">
    <BaddieBrand to="/baddiepages" suffix="Page" />
    <nav className="bps-desktop-nav"><a href="#creator">BaddiePage</a><button onClick={onDiscover}>Discover⌄</button><a href="#fan-access">Clubs</a><a href="#shop">Shop</a><Link to="/tap">BaddieTap</Link><Link to="/pricing">Pricing</Link></nav>
    <form className="bps-search" onSubmit={e => { e.preventDefault(); const username = query.trim().replace(/^@/, ''); if (username) navigate('/page/' + encodeURIComponent(username)); else onDiscover(); }}><Search size={16} /><input aria-label="Find member by username" placeholder="Find @username…" value={query} onChange={e => setQuery(e.target.value)} /></form>
    <button className="bps-bag" aria-label="Open shopping bag" onClick={onBag}><ShoppingBag size={21} /></button>
    <Link className="bps-login bps-button" to="/login">Login</Link><Link className="bps-button bps-primary" to={accountPath}>Join Free</Link>
    <details className="bps-mobile-menu"><summary aria-label="Open menu"><Menu size={24} /></summary><nav><button onClick={onDiscover}>Discover</button><a href="#fan-access">Clubs</a><a href="#shop">Shop</a><a href="#events">Events</a><Link to="/tap">BaddieTap</Link><Link to="/pricing">Pricing</Link><Link to="/login">Login</Link></nav></details>
  </div></header>;
}