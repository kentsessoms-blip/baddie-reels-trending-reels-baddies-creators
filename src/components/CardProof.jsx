import React, { useState } from "react";
import { getTemplate, getTier, FONT_STACKS } from "@/lib/cardCatalog";
import { findService } from "@/lib/baddieServices";
import { ZoomIn, ZoomOut, Eye, Nfc, QrCode } from "lucide-react";

// Large, accurate front-and-back card proof at production scale.
// Uses the mapped supplier template dimensions (CR80 for Printags PVC/wood).
// Metal Tap Tag rendering is engraving-only (future use — no current metal tiers).
export default function CardProof({ design, templateSpec, showGuides = false }) {
  const [side, setSide] = useState("front");
  const [zoom, setZoom] = useState(1);

  const d = design || {};
  const tpl = getTemplate(d.template);
  const tier = getTier(d.tier);
  const accent = d.colors?.accent || tpl.accent;
  const text = d.colors?.text || tpl.text;
  const bg = d.colors?.background || tpl.bg;
  const fontStack = FONT_STACKS[d.font] || FONT_STACKS[tpl.font] || FONT_STACKS.system;
  const isNfc = (d.card_type || tier.card_type) === "nfc";
  const isMetal = templateSpec?.engravingOnly === true;

  const username = d.card_username || "yourname";
  const tapUrl = isNfc ? `https://baddie.cards/t/BAD•••••` : `https://baddie.cards/u/${username}`;
  const icons = (d.icons || []).map((k) => findService(k)).filter(Boolean);

  // Card proportions from template spec (CR80: 85.6:54)
  const aspectRatio = templateSpec ? templateSpec.width / templateSpec.height : 85.6 / 54;
  const baseWidth = 440;
  const cardWidth = baseWidth * zoom;
  const cardHeight = cardWidth / aspectRatio;

  // Safe area and bleed as percentages
  const safePadPct = templateSpec ? (templateSpec.safeArea / templateSpec.width) * 100 : 6;
  const bleedPadPct = templateSpec ? (templateSpec.bleed / templateSpec.width) * 100 : 3.5;

  const cardStyle = isMetal
    ? {
        background: "linear-gradient(135deg, #9a9a9a, #c8c8c8, #8a8a8a, #b0b0b0)",
        color: "#1a1a1a",
        fontFamily: fontStack,
      }
    : {
        background: bg,
        color: text,
        fontFamily: fontStack,
      };

  const qrSrc = (size) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(tapUrl)}`;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
        <div className="flex gap-1 p-1 rounded-full bg-white/5 border border-white/10">
          {["front", "back"].map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                side === s ? "bg-fuchsia-500 text-white" : "text-white/50 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10">
          <button onClick={() => setZoom(Math.max(1, zoom - 1))} className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-white/50 w-8 text-center">{zoom}×</span>
          <button onClick={() => setZoom(Math.min(3, zoom + 1))} className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10">
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card render in scrollable container */}
      <div className="w-full overflow-auto rounded-2xl bg-black/20 border border-white/5 p-4 flex justify-center" style={{ maxHeight: "65vh" }}>
        <div className="relative" style={{ width: cardWidth, height: cardHeight, flexShrink: 0 }}>
          {/* Bleed guide */}
          {showGuides && (
            <div
              className="absolute rounded-2xl border-2 border-dashed border-red-400/50 pointer-events-none"
              style={{ inset: `${bleedPadPct}%` }}
            />
          )}
          {/* Safe area guide */}
          {showGuides && (
            <div
              className="absolute rounded-xl border-2 border-dashed border-emerald-400/50 pointer-events-none"
              style={{ inset: `${safePadPct}%` }}
            />
          )}

          {/* Card body */}
          <div
            className="relative w-full h-full rounded-2xl shadow-2xl overflow-hidden"
            style={cardStyle}
          >
            {side === "front" ? (
              <FrontFace d={d} accent={accent} text={isMetal ? "#1a1a1a" : text} isNfc={isNfc} isMetal={isMetal} username={username} cardWidth={cardWidth} qrSrc={qrSrc} />
            ) : (
              <BackFace d={d} accent={accent} text={isMetal ? "#1a1a1a" : text} isNfc={isNfc} isMetal={isMetal} tapUrl={tapUrl} icons={icons} username={username} cardWidth={cardWidth} qrSrc={qrSrc} />
            )}
          </div>
        </div>
      </div>

      {/* Specs bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/50">
        {templateSpec && (
          <>
            <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
              {templateSpec.material}
            </span>
            <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10 capitalize">
              {templateSpec.finish} finish
            </span>
            <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
              {templateSpec.width}×{templateSpec.height}mm
            </span>
          </>
        )}
        {isNfc ? (
          <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300">
            <Nfc className="w-3 h-3" /> NFC chip
          </span>
        ) : (
          <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
            <QrCode className="w-3 h-3" /> QR only
          </span>
        )}
        {isMetal && (
          <span className="px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300">
            Engraving only
          </span>
        )}
      </div>

      <p className="text-[11px] text-white/40 font-mono break-all text-center max-w-[400px]">
        {isNfc ? "NFC encodes: " : "QR encodes: "}
        {tapUrl}
      </p>
    </div>
  );
}

function FrontFace({ d, accent, text, isNfc, isMetal, username, cardWidth, qrSrc }) {
  const scale = cardWidth / 440;
  const photoTop = d.layout?.photoPosition !== "left";

  if (isMetal) {
    // Engraving-only: monochrome, no color photo, etched look
    return (
      <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: `${20 * scale}px` }}>
        <div className="flex justify-center">
          <div
            className="rounded-full grid place-items-center font-black"
            style={{
              width: 48 * scale, height: 48 * scale,
              border: `${1.5 * scale}px solid #444`,
              color: "#2a2a2a",
              fontSize: 20 * scale,
            }}
          >
            {(d.card_name || "B").charAt(0).toUpperCase()}
          </div>
        </div>
        <div className="text-center">
          <p className="font-bold tracking-wide" style={{ color: "#1a1a1a", fontSize: 16 * scale }}>
            {(d.card_name || "Your name").toUpperCase()}
          </p>
          <p className="font-mono opacity-70" style={{ color: "#333", fontSize: 11 * scale }}>
            @{username}
          </p>
          {d.card_title && (
            <p className="opacity-60 mt-0.5" style={{ color: "#444", fontSize: 10 * scale }}>
              {d.card_title}
            </p>
          )}
        </div>
        <div className="flex items-end justify-between">
          <span className="font-bold tracking-widest opacity-50" style={{ color: "#333", fontSize: 9 * scale }}>
            BADDIE.CARDS
          </span>
          {isNfc && (
            <span className="font-bold tracking-wider opacity-60" style={{ color: "#444", fontSize: 8 * scale }}>
              [NFC]
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: `${20 * scale}px` }}>
      <div className={`flex items-start ${photoTop ? "justify-center" : "justify-between"}`}>
        {d.photo_url ? (
          <img
            src={d.photo_url}
            alt=""
            className="rounded-full object-cover ring-2"
            style={{ width: 56 * scale, height: 56 * scale, ringColor: accent }}
          />
        ) : (
          <div
            className="rounded-full grid place-items-center font-black"
            style={{
              width: 56 * scale, height: 56 * scale,
              border: `${1.5 * scale}px solid ${accent}`,
              fontSize: 22 * scale,
            }}
          >
            {(d.card_name || "B").charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className={d.layout?.namePosition === "center" ? "text-center" : "text-left"}>
        <p className="font-bold leading-tight" style={{ color: text, fontSize: 18 * scale }}>
          {d.card_name || "Your name"}
        </p>
        <p className="opacity-80" style={{ color: text, fontSize: 12 * scale }}>
          @{username}
        </p>
        {d.card_title && (
          <p className="opacity-70 mt-0.5" style={{ color: text, fontSize: 10 * scale }}>
            {d.card_title}
          </p>
        )}
      </div>

      <div className="flex items-end justify-between">
        <span className="font-bold tracking-widest opacity-70" style={{ color: text, fontSize: 9 * scale }}>
          BADDIE.CARDS
        </span>
        {isNfc ? (
          <div className="flex items-center gap-1">
            <span className="font-bold" style={{ color: accent, fontSize: 8 * scale }}>NFC</span>
            <div
              className="rounded-sm border"
              style={{ width: 28 * scale, height: 16 * scale, borderColor: `${accent}80` }}
            >
              <div className="w-full h-full rounded-sm border border-dashed opacity-60" style={{ borderColor: accent }} />
            </div>
          </div>
        ) : (
          <div className="rounded bg-white/90 p-0.5" style={{ width: 36 * scale, height: 36 * scale }}>
            <img src={qrSrc(64)} alt="QR" className="w-full h-full" />
          </div>
        )}
      </div>
    </div>
  );
}

function BackFace({ d, accent, text, isNfc, isMetal, tapUrl, icons, username, cardWidth, qrSrc }) {
  const scale = cardWidth / 440;

  if (isMetal) {
    // Metal back: NFC panel in center, QR in half-chip zone (left)
    return (
      <div className="absolute inset-0 flex items-center justify-center" style={{ padding: `${16 * scale}px` }}>
        {/* NFC panel — no print zone */}
        <div
          className="absolute rounded-lg border-2 border-dashed"
          style={{
            left: "50%", top: "50%",
            transform: "translate(-50%, -50%)",
            width: "35%", height: "40%",
            borderColor: "#666",
            background: "rgba(0,0,0,0.08)",
          }}
        >
          <span className="absolute inset-0 grid place-items-center text-[8px] font-bold text-gray-500">
            NFC — NO PRINT
          </span>
        </div>
        {/* QR in half-chip zone */}
        {d.back?.showQR !== false && (
          <div className="absolute left-[12%] top-1/2 -translate-y-1/2 rounded bg-white/95 p-1" style={{ width: 40 * scale, height: 40 * scale }}>
            <img src={qrSrc(80)} alt="QR" className="w-full h-full" />
          </div>
        )}
        <span className="absolute bottom-3 font-bold tracking-widest opacity-40" style={{ color: "#333", fontSize: 8 * scale }}>
          TAP ♥ CONNECT
        </span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{ padding: `${16 * scale}px` }}>
      <div className="rounded-lg bg-white p-1" style={{ width: 72 * scale, height: 72 * scale }}>
        <img src={qrSrc(140)} alt="QR" className="w-full h-full" />
      </div>
      <p className="font-mono opacity-70" style={{ color: text, fontSize: 9 * scale }}>
        baddie.cards/u/{username}
      </p>
      {d.back?.showSocials && icons.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 mt-1">
          {icons.slice(0, 8).map((s, i) => (
            <span
              key={i}
              className="rounded-full grid place-items-center"
              style={{
                width: 24 * scale, height: 24 * scale,
                border: `${1 * scale}px solid ${accent}80`,
                color: text,
                fontSize: 11 * scale,
              }}
              title={s.label}
            >
              {s.emoji}
            </span>
          ))}
        </div>
      )}
      {isNfc && (
        <div className="flex items-center gap-1 mt-1">
          <Nfc className="w-3 h-3" style={{ color: accent }} />
          <span className="font-bold opacity-60" style={{ color: accent, fontSize: 8 * scale }}>
            NFC CHIP
          </span>
        </div>
      )}
      <span className="absolute bottom-3 font-bold tracking-widest opacity-50" style={{ color: text, fontSize: 8 * scale }}>
        TAP ♥ CONNECT ♥ BE SEEN
      </span>
    </div>
  );
}