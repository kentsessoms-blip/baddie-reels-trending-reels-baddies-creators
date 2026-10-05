import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';
import LandingSignupButton from '@/components/LandingSignupButton';
export default function HBCUNav() {
  const [open, setOpen] = useState(false);
  return <header className="hb-nav" style={{ flexWrap: 'wrap' }}><Link to="/hbcu-baddies" className="hb-brand" aria-label="HBCU Baddies home"><GraduationCap /><span>HBCU<em>Baddies</em><small>POWERED BY BADDIELINK</small></span></Link><LandingSignupButton /><button className="hb-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button><nav className={open ? 'hb-links hb-links-open' : 'hb-links'} aria-label="HBCU navigation">{[['Home','#home'],['Schools','#schools'],['Baddies','#baddies'],['Businesses','#businesses'],['Homecoming','#homecoming']].map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}</nav></header>;
}