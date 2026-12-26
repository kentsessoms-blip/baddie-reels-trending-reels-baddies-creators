import React, { useEffect, useRef, useState } from "react";
import { getTemplate, FONT_STACKS } from "@/lib/cardCatalog";
import BaddieGirlArt from "@/components/BaddieGirlArt";
import { ZoomIn, ZoomOut, Nfc } from "lucide-react";
import { useQrDataUrl } from "@/hooks/useQrDataUrl";

// Large, accurate front-and-back card proof at production scale (CR80).
// Single PVC NFC product. Front: Baddie Girl + branding. Back: TAP OR SCAN, QR, NFC.
export default function CardProof({ design, templateSpec, showGuides = false }) {
  const [side, setSide] = useState("front");
  const [zoom, setZoom] = useState(1);
  const d = design || {};
  const tpl = getTemplate(d.template);
  const accent = d.colors?.accent || tpl.accent;
  const text = d.colors?.text || tpl.text;
  const bg = d.colors?.background || tpl.bg;
  const fontStack = FONT_STACKS[d.font] || FONT_STACKS[tpl.font] || FONT_STACKS.system;
  const username = d.card_username || "yourname";
  const tapUrl = `https://baddietap.com/t/BAD•••••••`;

  const aspectRatio = templateSpec ? templateSpec.width / templateSpec.height : 85.6 / 54;
  const viewportRef = useRef(null);
  const [baseWidth, setBaseWidth] = useState(440);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const fit = () => {
      const style = window.getComputedStyle(viewport);
      const available = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (available > 0) setBaseWidth(Math.min(440, available));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);
  const cardWidth = baseWidth * zoom;
  const cardHeight = cardWidth / aspectRatio;
  const safePadPct = templateSpec ? (templateSpec.safeArea / templateSpec.width) * 100 : 6;
  const bleedPadPct = templateSpec ? (templateSpec.bleed / templateSpec.width) * 100 : 3.5;
  const cardStyle = { background: bg, color: text, fontFamily: fontStack };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
        <div className="flex gap-1 p-1 rounded-full bg-white/5 border border-white/10">
          {["front", "back"].map((s) => (
            <button key={s} onClick={() => setSide(s)} className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${side === s ? "bg-fuchsia-500 text-white" : "text-white/50 hover:text-white"}`}>{s}</button>
          ))}
        </div>
        <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10">
          <button onClick={() => setZoom(Math.max(1, zoom - 1))} className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10"><ZoomOut className="w-4 h-4" /></button>
          <span className="text-xs text-white/75 w-8 text-center">{zoom}×</span>
          <button onClick={() => setZoom(Math.min(3, zoom + 1))} className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10"><ZoomIn className="w-4 h-4" /></button>
        </div>
      </div>

      <div ref={viewportRef} className="w-full overflow-auto rounded-2xl bg-black/20 border border-white/5 p-4" style={{ maxHeight: "65vh" }}>
        <div className="relative mx-auto" style={{ width: cardWidth, height: cardHeight }}>
          {showGuides && <div className="absolute rounded-2xl border-2 border-dashed border-red-400/50 pointer-events-none" style={{ inset: `${bleedPadPct}%` }} />}
          {showGuides && <div className="absolute rounded-xl border-2 border-dashed border-emerald-400/50 pointer-events-none" style={{ inset: `${safePadPct}%` }} />}
          <div className="relative w-full h-full rounded-2xl shadow-2xl overflow-hidden" style={cardStyle}>
            {side === "front" ? <FrontFace d={d} accent={accent} text={text} username={username} cardWidth={cardWidth} /> : <BackFace accent={accent} text={text} tapUrl={tapUrl} username={username} cardWidth={cardWidth} />}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/75">
        {templateSpec && (<><span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">{templateSpec.material}</span><span className="px-2 py-1 rounded-full bg-white/5 border border-white/10 capitalize">{templateSpec.finish} finish</span><span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">{templateSpec.width}×{templateSpec.height}mm</span></>)}
        <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300"><Nfc className="w-3 h-3" /> NFC chip + printed QR</span>
      </div>
      <p className="text-[11px] text-white/70 font-mono break-all text-center max-w-[400px]">NFC + QR encodes: {tapUrl}</p>
    </div>
  );
}

function FrontFace({ d, accent, text, username, cardWidth }) {
  const scale = cardWidth / 440;
  return (
    <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: `${20 * scale}px` }}>
      <div className="flex items-start justify-between">
        {d.photo_url ? (
          <img src={d.photo_url} alt="" className="rounded-full object-cover ring-2" style={{ width: 52 * scale, height: 52 * scale, ringColor: accent }} />
        ) : (
          <div className="rounded-full grid place-items-center font-black" style={{ width: 52 * scale, height: 52 * scale, border: `${1.5 * scale}px solid ${accent}`, fontSize: 20 * scale, color: accent }}>{(d.card_name || "B").charAt(0).toUpperCase()}</div>
        )}
        <BaddieGirlArt accent={accent} text={text} className="opacity-90" style={{ width: 72 * scale, height: 72 * scale }} />
      </div>
      <div className="text-left">
        <p className="font-bold leading-tight" style={{ color: text, fontSize: 18 * scale }}>{d.card_name || "Your name"}</p>
        <p className="opacity-80" style={{ color: text, fontSize: 12 * scale }}>@{username}</p>
        {d.card_title && <p className="opacity-70 mt-0.5" style={{ color: text, fontSize: 10 * scale }}>{d.card_title}</p>}
      </div>
      <div className="flex items-end justify-between">
        <span className="font-bold tracking-widest opacity-70" style={{ color: text, fontSize: 9 * scale }}>BADDIE.CARDS</span>
        <div className="flex items-center gap-1">
          <span className="font-bold" style={{ color: accent, fontSize: 8 * scale }}>NFC</span>
          <div className="rounded-sm border" style={{ width: 28 * scale, height: 16 * scale, borderColor: `${accent}80` }}><div className="w-full h-full rounded-sm border border-dashed opacity-60" style={{ borderColor: accent }} /></div>
        </div>
      </div>
    </div>
  );
}

function BackFace({ accent, text, tapUrl, username, cardWidth }) {
  const scale = cardWidth / 440;
  const { dataUrl: qrDataUrl } = useQrDataUrl(tapUrl, { margin: 8, width: 160 });
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{ padding: `${16 * scale}px` }}>
      <p className="font-bold tracking-[0.2em]" style={{ color: text, fontSize: 10 * scale }}>TAP OR SCAN</p>
      <div className="rounded-lg bg-white p-2" style={{ width: 96 * scale, height: 96 * scale }}>
        {qrDataUrl ? <img src={qrDataUrl} alt="QR" className="w-full h-full" /> : <div className="w-full h-full animate-pulse rounded bg-gray-200" />}
      </div>
      <p className="font-mono opacity-80" style={{ color: text, fontSize: 9 * scale }}>baddietap.com/t/{username === "yourname" ? "•••••" : ""}</p>
      <div className="flex items-center gap-1"><Nfc className="w-3 h-3" style={{ color: accent }} /><span className="font-bold opacity-70" style={{ color: accent, fontSize: 8 * scale }}>NFC CHIP</span></div>
      <span className="absolute bottom-3 font-bold tracking-widest opacity-50" style={{ color: text, fontSize: 8 * scale }}>BADDIE.CARDS</span>
    </div>
  );
}