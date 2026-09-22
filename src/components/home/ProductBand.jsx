import React from "react";
import { Link } from "react-router-dom";
import { Smartphone, CreditCard, KeyRound, QrCode } from "lucide-react";

const products = [[Smartphone,"Phone","Share your profile directly from your phone."],[CreditCard,"NFC Card","Tap your custom BaddieTap card against someone’s phone."],[KeyRound,"NFC Keychain","Put BaddieTap on your keys, purse, or bag."],[QrCode,"QR Code","Let anyone scan your profile when tapping isn’t convenient."]];

export default function ProductBand() {
  return <section className="bt-products" id="cards">
    <div className="bt-section-title"><p className="bt-kicker">TAKE YOUR BADDIE TAP EVERYWHERE</p><h2>ONE PROFILE POWERS <span>EVERYTHING.</span></h2></div>
    <div className="bt-product-grid">{products.map(([Icon,title,text]) => <article key={title}><Icon /><h3>{title}</h3><p>{text}</p></article>)}</div>
    <div className="bt-product-actions"><Link to="/order" className="bt-pill bt-large">Shop Baddie Tap</Link></div>
  </section>;
}