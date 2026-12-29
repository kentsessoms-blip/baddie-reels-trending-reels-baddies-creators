import React, { useState } from "react";
import { getTemplate, FONT_STACKS } from "@/lib/cardCatalog";
import BaddieGirlArt from "@/components/BaddieGirlArt";
import { Nfc } from "lucide-react";
import { useQrDataUrl } from "@/hooks/useQrDataUrl";
import { PROFILE_BASE_URL } from "@/lib/profileUrl";

// Live preview of the Baddie Tap Card from structured design data.
// Front: Baddie Girl illustration + name/username + branding + NFC.
// Back: TAP OR SCAN, NFC icon, large QR with quiet zone, username, baddie.cards.
export default function CardPreview({ design }) {
  const [side, setSide] = useState("front");
  const d = design || {};
  const tpl = getTemplate(d.template);
  const accent = d.colors?.accent || tpl.accent;
  const text = d.colors?.text || tpl.text;
  const bg = d.colors?.background || tpl.bg;
  const fontStack = FONT_STACKS[d.font] || FONT_STACKS[tpl.font] || FONT_STACKS.system;
  const username = d.card_username || "yourname";
  const tapUrl = `${PROFILE_BASE_URL}/t/BAD•••••`;

  const cardStyle = { background: bg, color: text, fontFamily: fontStack };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-1 p-1 rounded-full bg-white/5 border border-white/10">
        {["front", "back"].map((s) => (
          <button key={s} onClick={() => setSide(s)} className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${side === s ? "bg-fuchsia-500 text-white" : "text-white/50 hover:text-white"}`}>{s}</button>
        ))}
      </div>
      <div className="relative" style={{ perspective: 1200 }}>
        <div className="relative w-[300px] h-[190px] rounded-2xl shadow-2xl overflow-hidden transition-transform" style={{ ...cardStyle, transform: "rotate(-4deg)" }}>
          {side === "front" ? <FrontFace d={d} accent={accent} text={text} username={username} /> : <BackFace accent={accent} text={text} tapUrl={tapUrl} username={username} />}
        </div>
      </div>
      <p className="text-[11px] text-white/70 font-mono break-all text-center max-w-[280px]">NFC + QR encodes: {tapUrl}</p>
    </div>
  );
}

function FrontFace({ d, accent, text, username }) {
  return (
    <div className="absolute inset-0 p-4 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        {d.photo_url ? (
          <img src={d.photo_url} alt="" className="w-11 h-11 rounded-full object-cover ring-2" style={{ ringColor: accent }} />
        ) : (
          <div className="w-11 h-11 rounded-full grid place-items-center font-black text-lg" style={{ border: `1.5px solid ${accent}`, color: accent }}>{(d.card_name || "B").charAt(0).toUpperCase()}</div>
        )}
        <BaddieGirlArt accent={accent} text={text} className="w-16 h-16 opacity-90" />
      </div>
      <div className="text-left">
        <p className="font-bold text-base leading-tight" style={{ color: text }}>{d.card_name || "Your name"}</p>
        <p className="text-[11px] opacity-80" style={{ color: text }}>@{username}</p>
        {d.card_title && <p className="text-[10px] opacity-70 mt-0.5" style={{ color: text }}>{d.card_title}</p>}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-[9px] font-bold tracking-widest opacity-70" style={{ color: text }}>BADDIE.CARDS</span>
        <div className="flex items-center gap-1">
          <span className="text-[8px] font-bold" style={{ color: accent }}>NFC</span>
          <div className="w-7 h-4 rounded-sm border" style={{ borderColor: `${accent}80` }}><div className="w-full h-full rounded-sm border border-dashed opacity-60" style={{ borderColor: accent }} /></div>
        </div>
      </div>
    </div>
  );
}

function BackFace({ accent, text, tapUrl, username }) {
  const { dataUrl: qrDataUrl } = useQrDataUrl(tapUrl, { margin: 8, width: 160 });
  return (
    <div className="absolute inset-0 p-4 flex flex-col items-center justify-center gap-2">
      <p className="text-[9px] font-bold tracking-[0.2em]" style={{ color: text }}>TAP OR SCAN</p>
      <div className="rounded-lg bg-white p-2" style={{ width: 88, height: 88 }}>
        {qrDataUrl ? <img src={qrDataUrl} alt="QR" className="w-full h-full" /> : <div className="w-full h-full animate-pulse rounded bg-gray-200" />}
      </div>
      <p className="text-[9px] font-mono opacity-80" style={{ color: text }}>{PROFILE_BASE_URL.replace(/^https?:\/\//, "")}/t/{username === "yourname" ? "•••••" : ""}</p>
      <div className="flex items-center gap-1"><Nfc className="w-3 h-3" style={{ color: accent }} /><span className="text-[8px] font-bold opacity-70" style={{ color: accent }}>NFC CHIP</span></div>
      <span className="absolute bottom-2 text-[8px] font-bold tracking-widest opacity-50" style={{ color: text }}>BADDIE.CARDS</span>
    </div>
  );
}