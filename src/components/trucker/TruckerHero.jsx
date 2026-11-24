import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Image } from '@/components/ui/image';

export const truckerArtwork = 'https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/f7d39dbd5_baddietrucker-hero.png';
export default function TruckerHero({ accountPath }) {
  return <section className="btr-hero" aria-label="BaddieTruckers introduction"><div className="btr-container btr-hero-stage">
    <div className="btr-hero-copy"><div><p className="btr-kicker">THE HOME FOR WOMEN IN TRUCKING</p>
      <h1 className="btr-hero-h1">BaddieTruckers:<br />Women in <em>Trucking.</em></h1>
      <p className="btr-hero-tagline">Big rigs. Bigger <em>moves.</em></p>
    </div>
      <div className="btr-hero-lower"><p>BaddieTruckers connects women truck drivers and trucking professionals through BaddieLink profiles, community discovery, job and resource links, and creator AI profiles. Put your business, socials and next connection behind one link, one scan, one tap.</p><Link className="btr-button" to={accountPath}>Create my BaddieLink <ArrowRight size={20} strokeWidth={1.5} /></Link><a className="btr-text-link" href="#community">Find your road crew ↗</a></div>
    </div><figure className="btr-hero-media"><Image src={truckerArtwork} alt="BaddieTruckers: the home for boss ladies in trucking. Drive, connect, learn and grow." fittingType="fit" className="btr-artwork" loading="eager" /></figure>
  </div></section>;
}