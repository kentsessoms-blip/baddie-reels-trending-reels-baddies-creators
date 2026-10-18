import React from 'react';
import { Link } from 'react-router-dom';
import LandingSignupButton from '@/components/LandingSignupButton';
import MobileNav from '@/components/nav/MobileNav';

export default function LandingSignupHeader() {
  return <header className="border-b border-border bg-vegas-night px-5 py-4 text-vegas-cream sm:px-8"><nav aria-label="Landing page navigation" className="mx-auto flex max-w-7xl flex-wrap items-center gap-4"><Link to="/" className="font-display text-xl font-bold">BaddieTap</Link><LandingSignupButton /><MobileNav /></nav></header>;
}