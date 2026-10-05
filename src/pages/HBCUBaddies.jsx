import React, { useEffect, useState } from 'react';
import HBCUNav from '@/components/hbcu/HBCUNav';
import HBCUHero from '@/components/hbcu/HBCUHero';
import HBCUFeatures from '@/components/hbcu/HBCUFeatures';
import HBCUPhonePreview from '@/components/hbcu/HBCUPhonePreview';
import HBCUSchools from '@/components/hbcu/HBCUSchools';
import HBCUCreators from '@/components/hbcu/HBCUCreators';
import HBCUBusiness from '@/components/hbcu/HBCUBusiness';
import HBCUCampusCards from '@/components/hbcu/HBCUCampusCards';
import HBCUFooter from '@/components/hbcu/HBCUFooter';
import '@/components/hbcu/HBCU.css';

export default function HBCUBaddies() {
  const [school, setSchool] = useState({ id: 'howard', name: 'Howard University' });
  useEffect(() => {
    const previous = document.title;
    document.title = 'HBCU Baddies | Campus. Culture. Confidence. Your Link.';
    return () => { document.title = previous; };
  }, []);
  const selectSchool = value => {
    setSchool(value);
    document.getElementById('baddies')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  };
  return <div className="hb-page"><HBCUNav /><main><HBCUHero /><div className="hb-content"><HBCUFeatures /><HBCUPhonePreview /><HBCUSchools selected={school} onSelect={selectSchool} /><div className="hb-middle-grid"><HBCUCreators school={school} /><HBCUBusiness /></div><HBCUCampusCards /></div></main><HBCUFooter /></div>;
}