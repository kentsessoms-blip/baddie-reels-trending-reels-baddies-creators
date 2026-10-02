import React from 'react';
import { Image } from '@/components/ui/image';

export const vegasHeroImage = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/c263f877c_generated_image.png';

export default function VegasHero() {
  return <div className="vg-hero">
    <Image src={vegasHeroImage} alt="Glamorous adult creator in a sparkling red evening dress overlooking the Las Vegas Strip at night" fittingType="fill" focalPointX={0.65} focalPointY={0.35} loading="eager" className="vg-hero-image" />
    <div className="vg-hero-shade" />
    <div className="vg-hero-copy">
      <p className="vg-kicker">Baddies Vegas · Nice is off the clock</p>
      <h1>Dirty mouth.<br /><em>Dangerous charm.</em></h1>
      <p>Lipstick on the glass. Trouble in the DMs. You didn’t come to Vegas to behave — leave them your link and something to think about at 3 a.m.</p>
    </div>
  </div>;
}