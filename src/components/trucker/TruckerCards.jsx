import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CreditCard, QrCode, Smartphone } from 'lucide-react';

// The three things this page can actually set up, each on its real route:
// the BaddieLink profile, the BaddieTap products, and an existing tap tag.
export default function TruckerCards({ user, accountPath }) {
  const cards = [
    {
      Icon: Smartphone,
      number: '01',
      title: 'Your digital business card',
      text: 'Your name, business links and contact options in one profile you can update as your journey grows.',
      path: accountPath,
      cta: user ? 'Manage my profile' : 'Create my profile',
    },
    {
      Icon: CreditCard,
      number: '02',
      title: 'Take it from link to tap',
      text: 'Explore BaddieTap cards and available tap products, with your existing profile at the other end.',
      path: '/tap',
      cta: 'Explore tap products',
    },
    {
      Icon: QrCode,
      number: '03',
      title: 'Already have a tap product?',
      text: 'Register a compatible blank tag you own, or manage your existing BaddieTap from the same account.',
      path: user ? '/my-tap' : '/register-card',
      cta: 'Connect my tap',
    },
  ];

  return (
    <section id="cards" className="btr-section">
      <div className="btr-container">
        <div className="btr-section-heading">
          <p className="btr-kicker">YOUR BUSINESS. ALWAYS RIDING WITH YOU.</p>
          <h2>Make every stop<br />a <em>connection.</em></h2>
          <p>
            From female owner operators and company drivers to women-owned trucking companies, every business
            has a story. Share yours without losing touch when the road takes you somewhere new.
          </p>
        </div>
        <div className="btr-card-grid">
          {cards.map(({ Icon, number, title, text, path, cta }) => (
            <article key={number}>
              <div className="btr-card-top">
                <Icon size={28} aria-hidden="true" />
                <span>{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <Link to={path}>{cta}<ArrowUpRight size={19} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}