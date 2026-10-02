import React from 'react';

const neighborhoods = [
  { name: 'The Strip', line: 'Less halo. More hell yes.', detail: 'Low lights. High heels. A look that says you know exactly what you’re doing. Put your socials, content and business behind one link — let them do the chasing.' },
  { name: 'Downtown Las Vegas', line: 'A little sleaze. A lot of swagger.', detail: 'Dive-bar neon. Smudged lipstick. Flirting with absolutely no subtlety. Last call is for the bar, not your DMs. Drop your link and keep the night alive.' },
  { name: 'Arts District', line: 'Pretty work. Filthy attitude.', detail: 'For the late-night muses with sharp tongues and zero interest in playing sweet. Show off your art, your hustle and your wicked little world. Make them look twice.' },
];

export default function VegasExplore() {
  return <section id="explore" className="vg-explore">
    <div className="vg-explore-inner">
      <p className="vg-kicker">Three spots. Not one innocent intention.</p>
      <h2>Vegas gets dirty.<br /><em>Make it your scene.</em></h2>
      <p className="vg-explore-lead">The Strip undresses your good-girl act. Downtown wears its sleaze proudly. The Arts District puts a pretty frame around bad intentions. Pick your poison. Leave your link.</p>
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