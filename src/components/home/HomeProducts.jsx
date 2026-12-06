import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clapperboard, Nfc, ShoppingBag, Sparkles } from "lucide-react";

// The connected products of the same Baddie account. They sit inside
// BaddieLink: the profile is the front door, these are what it opens onto.
const PRODUCTS = [
  {
    icon: Clapperboard,
    name: "BaddieReels",
    copy: "Post reels and vibes, and let every video lead back to your profile.",
    to: "/reels",
    cta: "Watch BaddieReels",
  },
  {
    icon: Nfc,
    name: "BaddieTap",
    copy: "Tap a card or phone sticker and the same profile opens in one touch.",
    to: "/tap",
    cta: "See BaddieTap",
  },
  {
    icon: ShoppingBag,
    name: "Shop & tips",
    copy: "Link your store, sell from your page and take tips from supporters.",
    to: "/baddiepages",
    cta: "See BaddiePages",
  },
  {
    icon: Sparkles,
    name: "Ask Jasmine",
    copy: "The BaddieLink assistant for your profile, card and account questions.",
    to: "/jasmine",
    cta: "Ask Jasmine",
  },
];

export default function HomeProducts() {
  return (
    <section className="blh-section blh-section-alt" id="products" aria-labelledby="blh-products-title">
      <div className="blh-shell">
        <header className="blh-section-head">
          <p className="blh-kicker">One account</p>
          <h2 id="blh-products-title" className="blh-h2">Connected to everything you do.</h2>
          <p className="blh-sub">
            BaddieLink is the front door. Reels, cards, shop, tips and the assistant are already inside
            the same account.
          </p>
        </header>
        <div className="blh-products">
          {PRODUCTS.map(({ icon: Icon, name, copy, to, cta }) => (
            <Link key={name} to={to} className="blh-product">
              <span className="blh-product-icon"><Icon size={21} aria-hidden="true" /></span>
              <h3>{name}</h3>
              <p>{copy}</p>
              <span className="blh-product-cta">{cta} <ArrowUpRight size={14} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}