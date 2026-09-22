import React from "react";
import { Link } from "react-router-dom";
import { Smartphone, CreditCard, KeyRound } from "lucide-react";

const products = [[Smartphone,"Digital BaddieTap","Your free, editable profile and personal BaddieTap URL."],[CreditCard,"BaddieTap Card","A custom NFC card connected to your live profile."],[KeyRound,"BaddieTap Keychain","A pocket-ready NFC keychain connected to the same profile."]];

export default function ProductBand() {
  return <section className="bt-products" id="cards">
    <div className="bt-section-title"><p className="bt-kicker">ONE IDENTITY. EVERYWHERE.</p><h2>CHOOSE HOW YOU <span>TAP.</span></h2><p>Change your links later without replacing your card or keychain.</p></div>
    <div className="bt-product-grid">{products.map(([Icon,title,text]) => <article key={title}><Icon /><h3>{title}</h3><p>{text}</p></article>)}</div>
    <div className="bt-product-actions"><Link to="/register" className="bt-pill bt-large">Create Free Profile</Link><Link to="/order" className="bt-outline bt-large">Shop Baddie Tap</Link></div>
  </section>;
}