import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, ExternalLink } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'Trucking jobs and resources for women in trucking: how BaddieTrucker lists vetted openings, plus the industry organisations worth knowing.';

// Genuine industry organisations. These are external links to the organisations
// themselves; nothing here is a BaddieTrucker listing or an invented employer.
const RESOURCES = [
  {
    name: 'Women In Trucking Association',
    url: 'https://www.womenintrucking.org/',
    note: 'Nonprofit working to encourage the employment of women in trucking and to celebrate their success.',
  },
  {
    name: 'FMCSA',
    url: 'https://www.fmcsa.dot.gov/',
    note: 'U.S. federal rules, CDL and medical requirements, and safety guidance for drivers and carriers.',
  },
  {
    name: 'Truckers Against Trafficking',
    url: 'https://truckersagainsttrafficking.org/',
    note: 'Training and reporting tools for drivers who may encounter trafficking on the road.',
  },
  {
    name: 'American Trucking Associations',
    url: 'https://www.trucking.org/',
    note: 'Industry news, workforce programmes and carrier resources.',
  },
];

export default function TruckerJobs() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const accountPath = user ? '/dashboard' : '/register';

  useSeoMeta({
    title: `Trucking Jobs & Resources | ${brand}`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/jobs'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← BaddieTrucker home</Link>
            <p className="btr-kicker">JOBS & RESOURCES</p>
            <h1>Work, and the people <em>who know the road.</em></h1>
            <p>
              BaddieTrucker lists openings only from employers the team has verified, and points you at the
              organisations that actually run trucking in the US. No scraped jobs, no invented pay.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to={accountPath}>
                {user ? 'Open my dashboard' : 'Create my BaddieLink'} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/help">Hiring? Talk to the team</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-openings">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-openings">Openings</h2>
            </div>
            <div className="btr-feed-state">
              <Briefcase size={35} aria-hidden="true" />
              <h3>No openings listed yet</h3>
              <p>
                Nothing is listed here until a vetted employer's role has been reviewed and added. When the first
                openings go live they will appear on this page with the employer, the lane and the requirements.
              </p>
              <Link className="btr-text-link" to="/help">Tell us about an opening ↗</Link>
            </div>
          </div>
        </section>

        <section className="btr-section btr-section-alt" aria-labelledby="trucker-resources">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2 id="trucker-resources">Resources worth knowing</h2>
              <p>These links open the organisations' own websites in a new tab.</p>
            </div>
            <ul className="btr-resource-list">
              {RESOURCES.map((resource) => (
                <li key={resource.url} className="btr-resource">
                  <a href={resource.url} target="_blank" rel="noreferrer">
                    <span className="btr-resource-name">
                      {resource.name} <ExternalLink size={14} aria-hidden="true" />
                    </span>
                    <span className="btr-resource-note">{resource.note}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="btr-discovery-note">
              External organisations are not affiliated with BaddieTrucker unless stated. Always confirm licensing and
              pay details directly with the employer or authority.
            </p>
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}