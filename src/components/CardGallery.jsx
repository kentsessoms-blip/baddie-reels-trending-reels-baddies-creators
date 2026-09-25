import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { CARD_TEMPLATES, FONT_STACKS } from "@/lib/cardCatalog";
import BaddieGirlArt from "@/components/BaddieGirlArt";
import { Nfc, QrCode, RefreshCw, Loader2 } from "lucide-react";

// Card gallery for the Home page. Eight artwork/color templates, one hardware product.
// Price is fetched from the server (admin-configured). While unset, shows "Pricing coming soon".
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
        <p className="bc-section-kicker">THE BADDIE TAP CARD</p>
        <h2>ONE CARD. <span>EIGHT VIBES.</span></h2>
        <p>Same PVC NFC card, printed QR + chip. Pick your artwork — same price, same tap URL.</p>
      </div>

      <div className="bc-gallery-grid">
        {CARD_TEMPLATES.map((template) => (
          <GalleryCard key={template.id} template={template} price={price} priceLoading={priceLoading} />
        ))}
      </div>

      <p className="bc-gallery-foot">
        All eight styles are printed artwork on the same PVC NFC card — not different materials or premium products.
        {price == null && !priceLoading && " Pricing is coming soon."}
      </p>
    </section>
  );
}

function GalleryCard({ template, price, priceLoading }) {
  const [side, setSide] = useState("front");
  const fontStack = FONT_STACKS[template.font] || FONT_STACKS.system;
  const tapUrl = "https://baddietap.com/t/BAD•••••";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=16&data=${encodeURIComponent(tapUrl)}`;

  return (
    <div className="bc-gallery-card">
      <div className="bc-gallery-card-preview">
        <button className="bc-gallery-card-flip" onClick={() => setSide(side === "front" ? "back" : "front")}>
          <RefreshCw className="w-2.5 h-2.5" /> {side === "front" ? "Back" : "Front"}
        </button>
        <MiniCard template={template} side={side} fontStack={fontStack} qrSrc={qrSrc} />
      </div>
      <div className="bc-gallery-card-info">
        <h3>{template.label}</h3>
        <p>{template.desc}</p>
        <div className="bc-gallery-card-badges">
          <span className="bc-gallery-card-badge nfc"><Nfc className="w-2.5 h-2.5" /> NFC</span>
          <span className="bc-gallery-card-badge qr"><QrCode className="w-2.5 h-2.5" /> QR</span>
        </div>
        {template.printNote && <p className="bc-gallery-card-note">{template.printNote}</p>}
        <div className="bc-gallery-card-price">
          {priceLoading ? <Loader2 className="w-4 h-4 animate-spin text-white/60" /> : price ? <><span className="text-lg">${(price / 100).toFixed(2)}</span> <span>one-time</span></> : <span className="text-sm text-white/75">Pricing coming soon</span>}
        </div>
        {price ? <Link to={`/order?template=${template.id}`} className="bc-gallery-card-btn">Customize this card</Link> : <span className="bc-gallery-card-btn is-disabled">Pricing to be announced</span>}
      </div>
    </div>
  );
}

function MiniCard({ template, side, fontStack, qrSrc }) {
  return (
    <div className="bc-mini-card bc-luxe-card" style={{ background: template.bg, color: template.text, fontFamily: fontStack }}>
      <div className="bc-luxe-glow" style={{ background: template.accent }} />
      {side === "front" ? (
        <div className="bc-mini-card-front bc-luxe-card-front">
          <div className="bc-luxe-crown" style={{ color: template.accent }}>♛</div>
          <div className="bc-luxe-portrait" style={{ borderColor: template.accent }}>
            <BaddieGirlArt accent={template.accent} text={template.text} className="w-12 h-12" />
          </div>
          <div className="bc-luxe-wordmark"><span>Baddie</span><b>Tap</b></div>
          <div className="bc-luxe-tagline">TAP · SHARE · CONNECT</div>
          <div className="bc-luxe-nfc" style={{ color: template.accent }}><Nfc className="w-5 h-5" /></div>
          <div className="bc-mini-card-foot">
            <span>BADDIETAP</span>
            <span style={{ color: template.accent }}>@baddie</span>
          </div>
        </div>
      ) : (
        <div className="bc-mini-card-back bc-luxe-card-back">
          <div className="bc-luxe-back-title" style={{ color: template.accent }}>TAP OR SCAN</div>
          <div className="bc-mini-card-qr"><img src={qrSrc} alt="QR" /></div>
          <div className="bc-mini-card-url">baddietap.com/t/•••••</div>
          <div className="bc-mini-card-chip" style={{ borderColor: `${template.accent}80` }}><span style={{ color: template.accent }}>NFC ENABLED</span></div>
          <div className="bc-mini-card-tag">TAP · SHARE · CONNECT</div>
        </div>
      )}
    </div>
  );
}