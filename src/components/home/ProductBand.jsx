import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Smartphone, CreditCard, KeyRound, Loader2 } from "lucide-react";

// Public products/pricing section. Card price is fetched from the server
// (admin-configured via BADDIE_TAP_CARD_PRICE_CENTS). While unset, the card
// shows "Coming soon" and no checkout CTA is offered. The keyring has no SKU
// yet, so it is shown as "Coming soon" honestly. The digital profile is free.
export default function ProductBand() {
  const [cardPrice, setCardPrice] = useState(null);
  const [priceLoading, setPriceLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke("getCardCatalog", {})
      .then((res) => setCardPrice(res.data?.price_cents ?? null))
      .catch(() => setCardPrice(null))
      .finally(() => setPriceLoading(false));
  }, []);

  return <section className="bt-products" id="cards">
    <div className="bt-section-title"><p className="bt-kicker">PROFILE FREE. CARDS OPTIONAL.</p><h2>EVERYTHING YOU NEED TO <span>BE FOUND.</span></h2><Link to="/pricing" className="bt-outline mt-4 inline-flex">See plans & pricing</Link></div>
    <div className="bt-product-grid">
      <article>
        <Smartphone />
        <h3>Digital Profile</h3>
        <p>One shareable link for your socials, contact, content, and business. Free, forever.</p>
        <div className="bt-product-price">Free</div>
        <Link to="/register" className="bt-pill">Create your profile</Link>
      </article>
      <article>
        <CreditCard />
        <h3>BaddieLink NFC Card</h3>
        <p>Black PVC NFC card with printed QR + chip. Tap to open your profile instantly.</p>
        <div className={`bt-product-price${!priceLoading && !cardPrice ? " is-soon" : ""}`}>
          {priceLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : cardPrice ? `$${(cardPrice / 100).toFixed(2)}` : "Coming soon"}
        </div>
        {cardPrice ? <Link to="/order" className="bt-pill">Customize</Link> : <span className="bt-product-soon">Pricing to be announced</span>}
      </article>
      <article>
        <KeyRound />
        <h3>NFC Keyring</h3>
        <p>Custom epoxy keyring with NFC. Carry BaddieLink on your keys, purse, or bag.</p>
        <div className="bt-product-price is-soon">Coming soon</div>
        <span className="bt-product-soon">Pricing to be announced</span>
      </article>
    </div>
  </section>;
}