import React from "react";

const audiences = ["Creators", "Models", "Stylists", "Influencers", "Entrepreneurs", "Artists", "Brands", "Everyday Baddies"];

export default function AudienceBand() {
  return <section className="bt-audience">
    <p className="bt-kicker">GOOD CONNECTIONS. BETTER VIBES. 💗</p>
    <div>{audiences.map((item) => <span key={item}>{item}</span>)}</div>
    <h2>Pretty People Make <span>Powerful Connections.</span></h2>
  </section>;
}