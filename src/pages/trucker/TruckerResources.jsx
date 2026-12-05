import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'Trucking resources for women drivers: licensing and rules, industry associations, safety programmes and career information, linking to the organisations that run them.';

// Organisations that actually run these programmes. Each link opens the
// organisation's own website; none of them is a BaddieTrucker listing.
const GROUPS = [
  {
    title: 'Licensing, rules and safety',
    note: 'The authorities that set the rules you drive under.',
    links: [
      {
        name: 'FMCSA',
        url: 'https://www.fmcsa.dot.gov/',
        note: 'U.S. federal rules, CDL and medical requirements, hours of service and safety guidance.',
      },
      {
        name: 'Truckers Against Trafficking',
        url: 'https://truckersagainsttrafficking.org/',
        note: 'Free training and reporting tools for drivers who may encounter trafficking on the road.',
      },
    ],
  },
  {
    title: 'Associations and community',
    note: 'Organisations built around the people in this industry.',
    links: [
      {
        name: 'Women In Trucking Association',
        url: 'https://www.womenintrucking.org/',
        note: 'Nonprofit working to encourage the employment of women in trucking and to celebrate their success.',
      },
      {
        name: 'American Trucking Associations',
        url: 'https://www.trucking.org/',
        note: 'Industry news, workforce programmes and carrier resources.',
      },
      {
        name: 'Owner-Operator Independent Drivers Association',
        url: 'https://www.ooida.com/',
        note: 'Resources and representation for owner-operators and independent drivers.',
      },
    ],
  },
  {
    title: 'Career and pay information',
    note: 'Independent data, not a promise about any one job.',
    links: [
      {
        name: 'U.S. Bureau of Labor Statistics: heavy and tractor-trailer truck drivers',
        url: 'https://www.bls.gov/ooh/transportation-and-material-moving/heavy-and-tractor-trailer-truck-drivers.htm',
        note: 'National pay and outlook data for the occupation, published by the U.S. government.',
      },
    ],
  },
];

// The resources page: grouped links to the organisations that run licensing,
// safety, community and career information, plus the way back into the site.
export default function TruckerResources() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const accountPath = user ? '/dashboard' : '/register';

  useSeoMeta({
    title: `Trucking Resources | ${brand}`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/resources'),
    siteName: brand,
  });

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← {brand} home</Link>
            <p className="btr-kicker">RESOURCES</p>
            <h1>The organisations <em>worth knowing.</em></h1>
            <p>
              Rules, safety programmes, associations and career data, linked straight to the people who run
              them. Everything here opens the organisation's own website in a new tab.
            </p>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to="/trucker/jobs">
                Jobs & openings <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/trucker/contact">Suggest a resource</Link>
            </div>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-resource-groups">
          <div className="btr-container">
            <h2 id="trucker-resource-groups" className="btr-visually-hidden">Resources by topic</h2>
            {GROUPS.map((group) => (
              <div key={group.title} className="btr-resource-group">
                <h3>{group.title}</h3>
                <p>{group.note}</p>
                <ul className="btr-resource-list">
                  {group.links.map((resource) => (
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
              </div>
            ))}

            <p className="btr-discovery-note">
              These organisations are independent and not affiliated with {brand} unless stated. Always confirm
              licensing, medical and pay details directly with the authority or employer.
            </p>
          </div>
        </section>

        <section className="btr-section btr-section-alt">
          <div className="btr-container">
            <div className="btr-section-heading">
              <h2>Keep your own details in one place</h2>
              <p>
                Resources change, but your link shouldn't have to. Put your socials, contact details and work
                on one page you control.
              </p>
            </div>
            <div className="btr-page-actions">
              <Link className="btr-button btr-button-pink" to={accountPath}>
                {user ? 'Open my dashboard' : 'Create my BaddieLink'} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btr-button" to="/trucker/baddielink">See how it works</Link>
            </div>
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}