import React, { useState } from "react";
import { getTemplate, getTier, FONT_STACKS } from "@/lib/cardCatalog";
import { findService } from "@/lib/baddieServices";

// Live preview of a physical Baddie card from structured design data.
// Renders front and back; the same data is what gets sent to the factory.
export default function CardPreview({ design }) {
  const [side, setSide] = useState("front");
  const d = design || {};
  const tpl = getTemplate(d.template);
  const tier = getTier(d.tier);
  const accent = d.colors?.accent || tpl.accent;
  const text = d.colors?.text || tpl.text;
  const bg = d.colors?.background || tpl.bg;
  const fontStack = FONT_STACKS[d.font] || FONT_STACKS[tpl.font] || FONT_STACKS.system;
  const isNfc = (d.card_type || tier.card_type) === "nfc";

  const username = d.card_username || "yourname";
  const tapUrl = isNfc
    ? `${window.location.origin}/t/BAD•••••`
    : `${window.location.origin}/u/${username}`;

  const icons = (d.icons || []).map((k) => findService(k)).filter(Boolean);

  const cardStyle = {
    background: bg,
    color: text,
    fontFamily: fontStack,
  };

  return (
    <div className="flex flex-col items-center gap-4">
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

      <div className="relative" style={{ perspective: 1200 }}>
        <div
          className="relative w-[300px] h-[190px] rounded-2xl shadow-2xl overflow-hidden transition-transform"
          style={{ ...cardStyle, transform: "rotate(-4deg)" }}
        >
          {side === "front" ? (
            <FrontFace d={d} accent={accent} text={text} isNfc={isNfc} username={username} />
          ) : (
            <BackFace d={d} accent={accent} text={text} isNfc={isNfc} tapUrl={tapUrl} icons={icons} username={username} />
          )}
        </div>
      </div>

      <p className="text-[11px] text-white/40 font-mono break-all text-center max-w-[280px]">
        {isNfc ? "NFC chip encodes: " : "QR encodes: "}
        {tapUrl}
      </p>
    </div>
  );
}

function FrontFace({ d, accent, text, isNfc, username }) {
  const photoTop = d.layout?.photoPosition !== "left";
  return (
    <div className="absolute inset-0 p-5 flex flex-col justify-between">
      <div className={`flex items-start ${photoTop ? "justify-center" : "justify-between"}`}>
        {d.photo_url ? (
          <img src={d.photo_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2" style={{ ringColor: accent }} />
        ) : (
          <div
            className="w-12 h-12 rounded-full grid place-items-center font-black text-xl"
            style={{ border: `1.5px solid ${accent}` }}
          >
            {(d.card_name || "B").charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className={d.layout?.namePosition === "center" ? "text-center" : "text-left"}>
        <p className="font-bold text-base leading-tight" style={{ color: text }}>
          {d.card_name || "Your name"}
        </p>
        <p className="text-[11px] opacity-80" style={{ color: text }}>
          @{username}
        </p>
        {d.card_title && (
          <p className="text-[10px] opacity-70 mt-0.5" style={{ color: text }}>
            {d.card_title}
          </p>
        )}
      </div>

      <div className="flex items-end justify-between">
        <span className="text-[9px] font-bold tracking-widest opacity-70" style={{ color: text }}>
          BADDIE.CARDS
        </span>
        {isNfc ? (
          <div className="flex items-center gap-1">
            <span className="text-[8px] font-bold" style={{ color: accent }}>NFC</span>
            <div className="w-7 h-4 rounded-sm border" style={{ borderColor: `${accent}80` }}>
              <div className="w-full h-full rounded-sm border border-dashed opacity-60" style={{ borderColor: accent }} />
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded bg-white/90 p-0.5">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=${encodeURIComponent("https://baddie.cards/u/" + username)}`}
              alt="QR"
              className="w-full h-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function BackFace({ d, accent, text, isNfc, tapUrl, icons, username }) {
  return (
    <div className="absolute inset-0 p-5 flex flex-col items-center justify-center gap-3">
      <div className="w-16 h-16 rounded-lg bg-white p-1">
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(tapUrl)}`}
          alt="QR"
          className="w-full h-full"
        />
      </div>
      <p className="text-[9px] font-mono opacity-70" style={{ color: text }}>
        baddie.cards/u/{username}
      </p>
      {d.back?.showSocials && icons.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 mt-1">
          {icons.slice(0, 8).map((s, i) => (
            <span
              key={i}
              className="w-6 h-6 rounded-full grid place-items-center text-[11px]"
              style={{ border: `1px solid ${accent}80`, color: text }}
              title={s.label}
            >
              {s.emoji}
            </span>
          ))}
        </div>
      )}
      <span className="absolute bottom-3 text-[8px] font-bold tracking-widest opacity-50" style={{ color: text }}>
        TAP ♥ CONNECT ♥ BE SEEN
      </span>
    </div>
  );
}