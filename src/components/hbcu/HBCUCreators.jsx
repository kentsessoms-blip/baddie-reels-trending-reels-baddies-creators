import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import CreatorShowcase from '@/components/showcase/CreatorShowcase';
export default function HBCUCreators({ school }) {
 return <section id="baddies" className="hb-panel hb-creators"><h2>Who’s the <span>baddest Baddie</span> on campus? <Crown /></h2><p className="hb-muted">{school.name} · Campus creator discovery</p><div className="hb-creator-feed"><CreatorShowcase query={{ scope: 'college', college_id: school.id }} limit={5} ariaLabel={`${school.name} creator showcase`} note="Be part of your campus community. Only approved, opted-in creators appear here." /></div><p className="hb-disclosure">Campus discovery is not a competition or verified ranking.</p><Link to="/register" className="hb-cta">Represent Your Campus →</Link></section>;
}