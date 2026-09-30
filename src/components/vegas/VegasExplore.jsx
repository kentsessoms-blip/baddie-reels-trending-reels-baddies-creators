import React from 'react';

const neighborhoods = [
  { name: 'The Strip', line: 'Dress to tease. Link to please.', detail: 'Necklines plunge. Standards don’t. Give that lingering look somewhere to land with your socials, content and business in one link.' },
  { name: 'Downtown Las Vegas', line: 'A little grit. A lot of temptation.', detail: 'Neon lips. Wicked wit. Chemistry that outlasts last call. Drop your link before the lights come on.' },
  { name: 'Arts District', line: 'Good taste. Bad intentions.', detail: 'For the muses who make a little trouble look like art. Show off your work, turn a few heads and keep them coming back.' },
];

export default function VegasExplore() {
  return <section id="explore" className="vg-explore">
    <div className="vg-explore-inner">
      <p className="vg-kicker">Three spots. Zero halo.</p>
      <h2>Explore Vegas <em>after dark.</em></h2>
      <p className="vg-explore-lead">The Strip flirts. Downtown gets naughty. The Arts District makes it an art form. Wherever you stir up trouble, leave your link behind.</p>
      <div className="vg-places">
        {neighborhoods.map((place, index) => <article key={place.name} className="vg-place">
          <span className="vg-place-number">0{index + 1} / LAS VEGAS</span>
          <h3>{place.name}</h3>
          <p className="vg-place-line">{place.line}</p>
          <p className="vg-place-detail">{place.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}