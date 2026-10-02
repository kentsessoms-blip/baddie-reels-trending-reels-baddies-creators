import React from 'react';
import { Image } from '@/components/ui/image';

export const vegasHeroImage = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44ca315a_generated_image.png';

export default function VegasHero() {
  return <div className="vg-hero">
    <Image src={vegasHeroImage} alt="Adult Vegas nightlife creator in a red satin dress holding a profile phone against the neon-lit Strip" fittingType="fill" focalPointX={0.65} focalPointY={0.35} loading="eager" className="vg-hero-image" />
    <div className="vg-hero-shade" />
    <div className="vg-hero-copy">
      <p className="vg-kicker">BaddieLink Vegas · All sleaze. No apologies.</p>
      <h1>Pretty face.<br /><em>Filthy reputation.</em></h1>
      <p>Cheap neon. Expensive taste. A mouth that gets you into trouble. Skip the sweet little introduction — drop your BaddieLink and be the reason they’re still checking their phone at 4 a.m.</p>
    </div>
  </div>;
}