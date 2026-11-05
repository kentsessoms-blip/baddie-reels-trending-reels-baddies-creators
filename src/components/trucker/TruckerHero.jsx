import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Image } from '@/components/ui/image';

export const truckerArtwork = 'https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/f7d39dbd5_baddietrucker-hero.png';
export default function TruckerHero({ accountPath }) {
  return <section className="btr-hero" aria-label="BaddieTrucker introduction"><div className="btr-container btr-hero-stage">
    <div className="btr-hero-copy"><div><p className="btr-kicker">THE HOME FOR WOMEN IN TRUCKING</p><h1>Big rigs.<br />Bigger <em>moves.</em></h1></div>
      <div className="btr-hero-lower"><p>BaddieTrucker connects female truck drivers and women CDL drivers with a community built for life on the road. Put your business, socials and next connection behind one link, one scan, one tap.</p><Link className="btr-button" to={accountPath}>Build my digital card <ArrowRight size={20} strokeWidth={1.5} /></Link><a className="btr-text-link" href="#community">Find your road crew ↗</a></div>
    </div><figure className="btr-hero-media"><Image src={truckerArtwork} alt="BaddieTrucker: The home for boss ladies in trucking. Drive, connect, learn and grow." fittingType="fit" className="btr-artwork" loading="eager" /></figure>
  </div></section>;
}