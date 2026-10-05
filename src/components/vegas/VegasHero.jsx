import React from 'react';
import { Image } from '@/components/ui/image';

export const vegasHeroImage = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/0b8f5a4e4_vegas.png';

export default function VegasHero() {
  return <div className="vg-hero">
    <Image src={vegasHeroImage} alt="Vegas BaddieLink artwork featuring creators, neon Las Vegas landmarks, and a profile phone" fittingType="fit" originWidth={1024} originHeight={1536} loading="eager" fetchPriority="high" className="vg-hero-image" />
    <div className="vg-hero-shade opacity-30" />
    <div className="vg-hero-copy">
      <p className="vg-kicker">BaddieLink Vegas · All sleaze. No apologies.</p>
      <h1>Pretty face.<br /><em>Filthy reputation.</em></h1>
      <p>Cheap neon. Expensive taste. A mouth that gets you into trouble. Skip the sweet little introduction — drop your BaddieLink and be the reason they’re still checking their phone at 4 a.m.</p>
    </div>
  </div>;
}