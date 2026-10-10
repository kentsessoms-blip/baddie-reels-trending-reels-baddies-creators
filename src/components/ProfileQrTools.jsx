import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Download, Nfc, QrCode, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { profileUrl } from "@/lib/profileUrl";
import DownloadSvgButton from "@/components/qr/DownloadSvgButton";
import { toPngDataUrl, toCanvasWithLogo, toSvg } from "@/lib/qrCode";

const STYLES = [
  { id: "fuchsia", label: "Baddie Pink", fg: "#d60082", bg: "#ffffff" },
  { id: "rose", label: "Rose Gold", fg: "#9d6577", bg: "#fff8f6" },
  { id: "mono", label: "Monochrome", fg: "#101014", bg: "#ffffff" },
  { id: "neon", label: "Neon Night", fg: "#ff4fb8", bg: "#0b0b12" },
];

export default function ProfileQrTools({ profile }) {
  const [style, setStyle] = useState(STYLES[0]);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const url = profileUrl(profile.username);
  const qrTarget = `${url}?source=qr`;

  useEffect(() => {
    let cancelled = false;
    toPngDataUrl(qrTarget, { margin: 8, color: style.fg, background: style.bg, width: 1000 })
      .then((d) => { if (!cancelled) setQrDataUrl(d); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [qrTarget, style]);

  const copy = async () => { await navigator.clipboard.writeText(url); toast({ title: "Profile URL copied" }); };
  const download = async () => {
    try {
      const dataUrl = await toCanvasWithLogo(qrTarget, { margin: 8, color: style.fg, background: style.bg, width: 1000, logoText: "B", logoBg: style.bg, logoFg: style.fg });
      const link = document.createElement("a");
      link.download = `${profile.username}-baddielink-qr.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      toast({ title: "Could not generate QR", variant: "destructive" });
    }
  };
  const share = async () => { if (navigator.share) await navigator.share({ title: `${profile.display_name} on BaddieLink`, url }); else copy(); };

  return <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><div className="flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-fuchsia-500/15"><QrCode className="w-5 h-5 text-fuchsia-300" /></div><div><h2 className="font-bold">Your profile QR code</h2><p className="mt-1 text-xs text-white/50">Always opens your live profile—even after you update it.</p></div></div><div className="mt-5 grid gap-5 sm:grid-cols-[190px_1fr] sm:items-center"><div className="relative rounded-2xl p-3" style={{ background: style.bg }}>{qrDataUrl ? <img src={qrDataUrl} alt="Your BaddieLink profile QR code" className="aspect-square w-full" /> : <div className="aspect-square w-full animate-pulse rounded bg-white/10" />}<span className="absolute inset-0 m-auto grid h-10 w-10 place-items-center rounded-full text-lg font-black" style={{ background: style.bg, color: style.fg }}>B</span></div><div><p className="text-xs font-semibold uppercase tracking-wider text-white/45">Choose a style</p><div className="mt-3 grid grid-cols-2 gap-2">{STYLES.map((item) => <button key={item.id} onClick={() => setStyle(item)} className={`rounded-xl border p-3 text-left text-xs ${style.id === item.id ? "border-fuchsia-400 bg-fuchsia-500/10" : "border-white/10 bg-black/20"}`}><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: item.fg }} />{item.label}</button>)}</div><div className="mt-4 flex flex-wrap gap-2"><Button onClick={download} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><Download className="w-4 h-4" />Download PNG</Button><DownloadSvgButton data={qrTarget} username={profile.username} color={style.fg} background={style.bg} /><Button onClick={share} variant="outline" className="rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10"><Share2 className="w-4 h-4" />Share</Button><Button onClick={copy} variant="ghost" className="text-white/60 hover:bg-white/10 hover:text-white"><Copy className="w-4 h-4" />Copy URL</Button><Link to="/order" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-fuchsia-300 hover:bg-white/10"><Nfc className="w-4 h-4" />Order NFC card</Link></div></div></div></section>;
}