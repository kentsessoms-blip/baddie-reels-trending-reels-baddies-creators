import React from 'react';

const neighborhoods = [
  { name: 'The Strip', line: 'Make every introduction count.', detail: 'Keep your links and creative work ready for every new connection.' },
  { name: 'Downtown Las Vegas', line: 'Show up with your whole world.', detail: 'One profile for your socials, content and business wherever you connect.' },
  { name: 'Arts District', line: 'Create your next connection.', detail: 'Share what you make and give your community one place to find you.' },
];

export default function VegasExplore() {
  return <section id="explore" className="vg-explore">
    <div className="vg-explore-inner">
      <p className="vg-kicker">Las Vegas creator hubs</p>
      <h2>Explore Vegas <em>after dark.</em></h2>
      <p className="vg-explore-lead">From the Strip to Downtown and the Arts District, make it easy for your people to find everything you do.</p>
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