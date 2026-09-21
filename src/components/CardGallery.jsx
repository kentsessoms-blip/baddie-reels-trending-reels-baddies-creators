import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CARD_TEMPLATES, CARD_CATEGORIES, FONT_STACKS } from "@/lib/cardCatalog";
import { Nfc, QrCode, RefreshCw } from "lucide-react";

// Card gallery with filters and front/back previews for the Home page.
// All cards are PVC NFC with rear QR — one-time purchase, no subscription required.
export default function CardGallery() {
  const [filter, setFilter] = useState("All");

  const filtered = filter === "All" ? CARD_TEMPLATES : CARD_TEMPLATES.filter((t) => t.category === filter);

  return (
    <section className="bc-gallery" id="cards">
      <div className="bc-gallery-header">
        <p className="bc-section-kicker">CHOOSE YOUR CARD</p>
        <h2>PICK YOUR <span>VIBE.</span></h2>
        <p>All cards are PVC NFC with rear QR. One-time purchase — no subscription required.</p>
      </div>

      <div className="bc-gallery-filters">
        {["All", ...CARD_CATEGORIES].map((cat) => (
          <button key={cat} onClick={() => setFilter(cat)} className={filter === cat ? "active" : ""}>
            {cat}
          </button>
        ))}
      </div>

      <div className="bc-gallery-grid">
        {filtered.map((template) => (
          <GalleryCard key={template.id} template={template} />
        ))}
      </div>

      <p className="bc-gallery-foot">
        All effects (holographic, chrome-look, gold, metallic) are printed visual styles on PVC — not actual metal or specialty materials.
      </p>
    </section>
  );
}

function GalleryCard({ template }) {
  const [side, setSide] = useState("front");

  return (
    <div className="bc-gallery-card">
      <div className="bc-gallery-card-preview">
        <button className="bc-gallery-card-flip" onClick={() => setSide(side === "front" ? "back" : "front")}>
          <RefreshCw className="w-2.5 h-2.5" /> {side === "front" ? "Back" : "Front"}
        </button>
        <MiniCard template={template} side={side} />
      </div>
      <div className="bc-gallery-card-info">
        <h3>{template.label}</h3>
        <p>{template.desc}</p>
        <div className="bc-gallery-card-badges">
          <span className="bc-gallery-card-badge nfc"><Nfc className="w-2.5 h-2.5" /> NFC</span>
          <span className="bc-gallery-card-badge qr"><QrCode className="w-2.5 h-2.5" /> Rear QR</span>
        </div>
        {template.print_note && <p className="bc-gallery-card-note">{template.print_note}</p>}
        <div className="bc-gallery-card-price">${(template.price / 100).toFixed(2)} <span>one-time</span></div>
        <Link to={`/order?template=${template.id}&tier=${template.default_tier}`} className="bc-gallery-card-btn">
          Customize
        </Link>
      </div>
    </div>
  );
}

function MiniCard({ template, side }) {
  const fontStack = FONT_STACKS[template.font] || FONT_STACKS.system;
  const isCustomPhoto = template.is_custom_photo;
  const tapUrl = "https://baddie.cards/t/BAD•••••";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(tapUrl)}`;

  return (
    <div className="bc-mini-card" style={{ background: template.bg, color: template.text, fontFamily: fontStack }}>
      {side === "front" ? (
        <div className="bc-mini-card-front">
          <div className="bc-mini-card-avatar" style={{ border: `1.5px solid ${template.accent}` }}>
            {isCustomPhoto ? (
              <span style={{ fontSize: 8, opacity: 0.6 }}>PHOTO</span>
            ) : (
              <span style={{ fontSize: 16, fontWeight: 800 }}>{template.label.charAt(0)}</span>
            )}
          </div>
          <div className="bc-mini-card-name">{template.label}</div>
          <div className="bc-mini-card-user">@baddie</div>
          <div className="bc-mini-card-foot">
            <span>BADDIE.CARDS</span>
            <span style={{ color: template.accent, fontWeight: 700, fontSize: 7 }}>NFC</span>
          </div>
        </div>
      ) : (
        <div className="bc-mini-card-back">
          <div className="bc-mini-card-qr">
            <img src={qrSrc} alt="QR" />
          </div>
          <div className="bc-mini-card-url">baddie.cards/t/•••••</div>
          <div className="bc-mini-card-chip" style={{ borderColor: `${template.accent}80` }}>
            <span style={{ color: template.accent }}>NFC CHIP</span>
          </div>
          <div className="bc-mini-card-tag">TAP ♥ CONNECT</div>
        </div>
      )}
    </div>
  );
}