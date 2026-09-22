import React from "react";
import { Smartphone, CreditCard, QrCode, Users } from "lucide-react";

const moments = [[Users,"Meet","At the club, salon, campus, convention, or anywhere connections happen."],[Smartphone,"Tap","Share from your phone without spelling out another username."],[CreditCard,"Open","A tap on your card or keychain opens your live profile."],[QrCode,"Connect","They choose the links that matter and connect instantly."]];

export default function FeatureStrip() {
  return <section className="bt-feature-wrap" id="features">
    <div className="bt-section-title"><p className="bt-kicker">MORE THAN A LINK PAGE</p><h2>“WHAT’S YOUR <span>BADDIETAP?</span>”</h2><p>Make tapping another person part of how people meet, share, and remember you.</p></div>
    <div className="bt-feature-grid">{moments.map(([Icon,title,text]) => <article key={title}><Icon /><h3>{title}</h3><p>{text}</p></article>)}</div>
  </section>;
}