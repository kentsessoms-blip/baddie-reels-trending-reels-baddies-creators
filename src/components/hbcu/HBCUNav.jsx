import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import LandingSignupButton from '@/components/LandingSignupButton';
import MobileNav from '@/components/nav/MobileNav';
import BaddieBrand from '@/components/brand/BaddieBrand';
export default function HBCUNav() {
  return <header className="hb-nav" style={{ flexWrap: 'wrap' }}><BaddieBrand to="/hbcu-baddies" name="HBCU" suffix="Baddies" /><LandingSignupButton /><MobileNav triggerClassName="hb-menu" /><nav className="hb-links" aria-label="HBCU navigation">{[['Home','#home'],['Schools','#schools'],['Baddies','#baddies'],['Businesses','#businesses'],['Homecoming','#homecoming']].map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav></header>;
}