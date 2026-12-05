import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Compass, Sparkles } from 'lucide-react';

const CARDS = [
  {
    Icon: Compass,
    title: 'Discover the crew',
    text: 'Find women drivers, owner-operators and trucking businesses who chose to be listed.',
    to: '/trucker/discover',
    cta: 'Open discovery',
  },
  {
    Icon: Briefcase,
    title: 'Jobs & resources',
    text: 'Vetted openings and the trucking organisations worth knowing, in one place.',
    to: '/trucker/jobs',
    cta: 'See jobs & resources',
  },
  {
    Icon: Sparkles,
    title: 'Ask Jasmine',
    text: 'Your Baddie AI for trucking questions: your profile, links, cards and next steps.',
    to: '/jasmine',
    cta: 'Ask a question',
  },
];

// The three trucker destinations that are not about your own card: discovery,
// work and the assistant. Each one is a real page in the trucker page system.
export default function TruckerSupportBand() {
  return (
    <section className="btr-section btr-support">
      <div className="btr-container">
        <div className="btr-section-heading">
          <p className="btr-kicker">THE WHOLE CREW, ONE ACCOUNT</p>
          <h2>Everything a Baddie needs <em>on the road.</em></h2>
        </div>
        <div className="btr-support-band">
          {CARDS.map(({ Icon, title, text, to, cta }) => (
            <Link key={to} to={to} className="btr-support-card">
              <Icon size={24} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
              <span>{cta} <ArrowUpRight size={16} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}