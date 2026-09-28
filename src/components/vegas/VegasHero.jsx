import React from 'react';
import { Image } from '@/components/ui/image';

export const vegasHeroImage = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/c263f877c_generated_image.png';

export default function VegasHero() {
  return <div className="vg-hero">
    <Image src={vegasHeroImage} alt="Glamorous adult creator in a sparkling red evening dress overlooking the Las Vegas Strip at night" fittingType="fill" focalPointX={0.65} focalPointY={0.35} loading="eager" className="vg-hero-image" />
    <div className="vg-hero-shade" />
    <div className="vg-hero-copy">
      <p className="vg-kicker">Baddies Vegas · Where it all began</p>
      <h1>What happens in Vegas?<br /><em>They remember you.</em></h1>
      <p>Make your entrance. Own the night. Keep every connection one tap away.</p>
    </div>
  </div>;
}