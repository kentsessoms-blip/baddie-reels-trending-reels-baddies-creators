import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { GALLERY_DESIGNS } from "@/lib/galleryDesigns";
import { Image } from "@/components/ui/image";
import KeychainGallery from "@/components/home/KeychainGallery";
import { Nfc, QrCode, Loader2 } from "lucide-react";

// Homepage card gallery: eight BaddieLink card designs, one price (admin-configured).
export default function CardGallery() {
  const [price, setPrice] = useState(null);
  const [priceLoading, setPriceLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke("getCardCatalog", {})
      .then((res) => setPrice(res.data?.price_cents ?? null))
      .catch(() => setPrice(null))
      .finally(() => setPriceLoading(false));
  }, []);

  return (
    <section className="bc-gallery" id="cards">
      <div className="bc-gallery-header">
        <p className="bc-section-kicker">THE BADDIELINK NFC CARD</p>
        <h2>ONE CARD. <span>EIGHT VIBES.</span></h2>
        <p>NFC chip + QR code on every card. Pick your finish — same price, same tap URL.</p>
      </div>

      <div className="bc-gallery-grid">
        {GALLERY_DESIGNS.map((design) => (
          <div key={design.id} className="bc-gallery-card">
            <div className="bc-gallery-card-image">
              <Image src={design.image} alt={`BaddieLink ${design.label} NFC card`} fittingType="fill" className="w-full h-full" />
            </div>
            <div className="bc-gallery-card-info">
              <h3>{design.label}</h3>
              <p>{design.tagline}</p>
              <div className="bc-gallery-card-badges">
                <span className="bc-gallery-card-badge nfc"><Nfc className="w-2.5 h-2.5" /> NFC</span>
                <span className="bc-gallery-card-badge qr"><QrCode className="w-2.5 h-2.5" /> QR</span>
              </div>
              <div className="bc-gallery-card-price">
                {priceLoading ? <Loader2 className="w-4 h-4 animate-spin text-white/60" /> : price ? <><span className="text-lg">${(price / 100).toFixed(2)}</span> <span>one-time</span></> : <span className="text-sm text-white/75">Pricing coming soon</span>}
              </div>
              {price ? <Link to="/order" className="bc-gallery-card-btn">Customize this card</Link> : <span className="bc-gallery-card-btn is-disabled">Pricing to be announced</span>}
            </div>
          </div>
        ))}
      </div>

      {price == null && !priceLoading && <p className="bc-gallery-foot">Pricing is coming soon.</p>}

      <KeychainGallery />
    </section>
  );
}