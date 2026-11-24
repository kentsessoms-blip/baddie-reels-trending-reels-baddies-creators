import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Link2, Sparkles, Users } from 'lucide-react';

// What the page actually is, in the four things it can do. Nothing here claims
// members, listings, jobs or testimonials: the community list and the links are
// whatever real members and real profiles put there.
const PILLARS = [
  {
    Icon: Link2,
    title: 'A BaddieLink profile',
    text: 'Your name, business, socials and contact options in one page you can update from the road. One link, one scan, one tap.',
  },
  {
    Icon: Users,
    title: 'Community discovery',
    text: 'Women truckers, owner operators and women-owned trucking businesses can opt in so other professionals can find them. Private by default, and only after your own consent and an approval.',
  },
  {
    Icon: Briefcase,
    title: 'Job and resource links',
    text: 'Point your profile at the job boards, CDL schools and trucking resources you already trust. BaddieTruckers links to them; it does not invent openings or placements.',
  },
  {
    Icon: Sparkles,
    title: 'Creator and AI profiles',
    text: 'Publish Baddie Reels, and let the AI on your page answer the questions you get asked most while you are driving.',
  },
];

export default function TruckerConnect({ user }) {
  const registerPath = user ? '/dashboard' : '/register';
  const profilePath = user ? '/onboarding' : '/register';
  return <section className="btr-section" aria-labelledby="btr-connect-heading"><div className="btr-container">
    <div className="btr-section-heading">
      <p className="btr-kicker">ONE LINK. THE WHOLE CREW.</p>
      <h2 id="btr-connect-heading">How BaddieTruckers<br /><em>connects you.</em></h2>
      <p>BaddieTruckers is the women-in-trucking home on BaddieLink. It brings women truck drivers and trucking professionals together through BaddieLink profiles, community discovery, job and resource links, and creator and AI profiles. You decide what is public, and you can change it at any time.</p>
    </div>
    <div className="btr-connect-grid">
      {PILLARS.map(({ Icon, title, text }) => <article key={title}>
        <Icon size={26} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{text}</p>
      </article>)}
    </div>
    <div className="btr-connect-ctas">
      <Link className="btr-button btr-button-pink" to={registerPath}>Register free <ArrowUpRight size={18} /></Link>
      <Link className="btr-button" to={profilePath}>Create your BaddieLink <ArrowUpRight size={18} /></Link>
      <Link className="btr-button" to="/reels">Explore Baddie Reels <ArrowUpRight size={18} /></Link>
    </div>
  </div></section>;
}