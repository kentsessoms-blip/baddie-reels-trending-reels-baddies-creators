import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Link2, MessageCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'BaddieTrucker is a community and profile platform for women in trucking: a real profile, one link that opens everything, and a directory of members who opted in.';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Real profiles, not listings',
    body: 'Every member here created their own profile and chose what to show. Nobody is added to the directory for you, and a location is never guessed from your phone.',
  },
  {
    icon: Link2,
    title: 'One link for the road',
    body: 'A BaddieLink page holds your socials, your contact details, your card and your work. Update it once and every card, QR code and shared link follows.',
  },
  {
    icon: MessageCircle,
    title: 'A community that answers',
    body: 'Members can message each other, and Jasmine, the Baddie assistant, is there for the quick questions when no one else is awake.',
  },
];

const STEPS = [
  {
    title: 'Create your Baddie account',
    body: 'One account covers BaddieTrucker, BaddieLink, BaddieTap cards and BaddieReels. You choose whether your profile appears in discovery.',
  },
  {
    title: 'Build your profile and link page',
    body: 'Add your photo, your lanes, your experience, your socials and the ways you want to be contacted. You can change all of it at any time.',
  },
  {
    title: 'Share one link, or tap a card',
    body: 'Your link opens the same profile from a text, an Instagram bio or a BaddieTap card. The card never needs replacing when your details change.',
  },
];

const NEXT = [
  { to: '/trucker/discover', label: 'Discover members', note: 'Browse the women who opted in to the directory, by region and by city.', icon: Compass },
  { to: '/trucker/jobs', label: 'Jobs & openings', note: 'Vetted openings and the industry organisations worth knowing.', icon: ShieldCheck },
  { to: '/trucker/baddielink', label: 'Your BaddieLink', note: 'See how one page holds everything you want to share.', icon: Link2 },
];

// The About page: what BaddieTrucker is, who it is for, how it works, and where
// to go next. Every claim here describes what the platform actually does.
export default function TruckerAbout() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const accountPath = user ? '/dashboard' : '/register';

  useSeoMeta({
    title: `About ${brand} | Women in Trucking`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/about'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← {brand} home</Link>
            <p className="btr-kicker">ABOUT</p>
            <h1>A home for women <em>who drive.</em></h1>
            <p>
              {brand} exists so a woman in trucking has one place to be found, one link to share and a
              community that already knows the road. Drive. Connect. Learn. Grow.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to={accountPath}>
                {user ? 'Open my dashboard' : 'Create my BaddieLink'} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/trucker/discover">Browse the community</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-about-why">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-about-why">Why it exists</h2>
            </div>
            <div className="btr-about-copy">
              <p>
                Trucking has been talked about for years as if it were one kind of driver. {brand} is the
                opposite of that: a directory and a set of tools built for women who drive, dispatch, own
                trucks, load freight or are working toward their first CDL.
              </p>
              <p>
                It is part of the wider Baddie network, so the same account that runs your trucker profile
                also runs your BaddieLink page, your BaddieTap card and your BaddieReels. Nothing here is
                scraped, invented or filled in on your behalf.
              </p>
            </div>

            <div className="btr-about-grid">
              {PILLARS.map(({ icon: Icon, title, body }) => (
                <article key={title}>
                  <Icon size={22} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="btr-section btr-section-alt" aria-labelledby="trucker-about-how">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-about-how">How it works</h2>
              <p>Three steps, and you can stop at any point. Your profile stays as private as you set it.</p>
            </div>
            <ol className="btr-step-list">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-about-next">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-about-next">Where to go next</h2>
            </div>
            <div className="btr-next-grid">
              {NEXT.map(({ to, label, note, icon: Icon }) => (
                <Link key={to} to={to}>
                  <Icon size={20} aria-hidden="true" />
                  <strong>{label}</strong>
                  <span>{note}</span>
                </Link>
              ))}
            </div>
            <p className="btr-discovery-note">
              Questions the page doesn't answer? <Link to="/trucker/contact">Contact the team</Link>, or read
              the <Link to="/help">help centre</Link>.
            </p>
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}