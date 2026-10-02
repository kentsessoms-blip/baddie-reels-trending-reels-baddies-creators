import React from 'react';

const neighborhoods = [
  { name: 'The Strip', line: 'Low neckline. High maintenance.', detail: 'Rooftop drinks. Elevator eyes. Absolutely no interest in acting innocent. Let them stare, then give them your BaddieLink. Looking is easy. Keeping up is their problem.' },
  { name: 'Downtown Las Vegas', line: 'Dive-bar dirty. Never boring.', detail: 'Sticky floors. Red lights. Lipstick that didn’t survive last call. You’re not here for polite conversation. Leave your link before you leave the bar — let the DMs get messy.' },
  { name: 'Arts District', line: 'A little cultured. A lot corrupted.', detail: 'Black lace, back-alley neon and a mouth the gallery can’t frame. Put your work, your socials and your deliciously questionable charm on one page. Pretty was never the whole story.' },
];

export default function VegasExplore() {
  return <section id="explore" className="vg-explore">
    <div className="vg-explore-inner">
      <p className="vg-kicker">Three neighborhoods. Leave your halo at home.</p>
      <h2>Neon lights.<br /><em>Shameless nights.</em></h2>
      <p className="vg-explore-lead">The Strip likes its trouble dressed up. Downtown likes it rough around the edges. The Arts District calls it self-expression. Same wicked grin. Different bar. Your BaddieLink belongs in all three.</p>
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