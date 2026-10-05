import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Crown } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import LandingSignupButton from '@/components/LandingSignupButton';

const links = [
  { label: 'Home', href: '/africa' }, { label: 'Explore', href: '/africa#explore' },
  { label: 'Countries', href: '/africa#regions' }, { label: 'Creators', href: '/africa#featured' },
  { label: 'Shop', href: '/africa#connect' }, { label: 'About', href: '/africa#community' },
];
export default function AfricaReferenceNav() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  return <header className="relative z-50 bg-africa-paper text-africa-ink border-b border-africa-ink/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-20 flex flex-wrap items-center justify-between gap-4 py-3">
      <Link to="/africa" className="flex items-center gap-2 shrink-0" aria-label="Baddies.Africa home">
        <span className="text-3xl" aria-hidden="true">🌍</span><span className="leading-none"><span className="block font-black tracking-tighter text-xl sm:text-2xl">Baddies.<span className="text-africa-pink">Africa</span><Crown className="inline w-4 h-4 text-africa-ink ml-1" /></span><small className="block text-[8px] tracking-[0.18em] font-bold uppercase mt-1">People · Culture · Creators · Connections</small></span>
      </Link>
      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 text-sm font-semibold">{links.map(link => <Link key={link.label} to={link.href} className="hover:text-africa-pink">{link.label}</Link>)}</nav>
      <div className="flex items-center gap-2 shrink-0">
        {!isAuthenticated && <Link to="/login" className="hidden sm:inline-flex rounded-full border border-africa-ink/25 px-4 py-2 text-xs font-semibold hover:border-africa-pink">Login</Link>}
        {isAuthenticated && <Link to="/dashboard" className="hidden sm:inline-flex text-xs font-bold">Dashboard</Link>}
        <LandingSignupButton />
        <button type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)} className="lg:hidden p-2 rounded-full border border-africa-ink/20">{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
      </div>
    </div>
    {open && <nav aria-label="Mobile navigation" className="lg:hidden absolute top-full inset-x-0 bg-africa-paper shadow-xl border-t border-africa-ink/10 px-5 py-4 grid grid-cols-2 gap-3">{links.map(link => <Link onClick={() => setOpen(false)} key={link.label} to={link.href} className="py-2 font-semibold hover:text-africa-pink">{link.label}</Link>)}</nav>}
  </header>;
}