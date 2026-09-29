import React, { useEffect, useState } from "react";
import { Gem } from "lucide-react";
import PhonePreviewEditor from "@/components/home/PhonePreviewEditor";
import "@/components/home/PhoneColorPreview.css";

const defaultLinks = ["Instagram", "TikTok", "Snapchat", "Shop My Look", "Book Me", "My Store", "Tip Me", "Work With Me"].map((label, index) => ({ id: `sample-${index}`, label, url: "" }));
const initialPreview = () => JSON.parse(localStorage.getItem("bt-phone-preview") || "null") || {};
const colors = [
  { name: "Pink", hex: "#fa2d9b" },
  { name: "Purple", hex: "#a879ef" },
  { name: "Teal", hex: "#29c9b9" },
  { name: "Gold", hex: "#d8ae60" },
  { name: "Blue", hex: "#6d9df4" },
];

export default function PhoneColorPreview() {
  const [initial] = useState(initialPreview);
  const [color, setColor] = useState(initial.color || colors[0].hex);
  const [background, setBackground] = useState(initial.background || "#100b10");
  const [links, setLinks] = useState(initial.links || defaultLinks);
  useEffect(() => { localStorage.setItem("bt-phone-preview", JSON.stringify({ color, background, links })); }, [color, background, links]);
  const safeUrl = value => { try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? url.href : null; } catch { return null; } };
  return <div className="bt-phone-customizer">
    <div className="bt-profile-phone bt-color-phone" style={{ "--preview-accent": color, "--preview-background": background }}>
      <div className="bt-phone-speaker" />
      <div className="bt-profile-screen">
        <div className="bt-phone-avatar">J</div>
        <h3>@yourname <span className="bt-diamond-badge"><Gem /></span></h3>
        <p className="bt-verified-copy">VERIFIED BADDIE</p>
        <p className="bt-demo-bio">Your beauty. Your business. Your world.</p>
        <div className="bt-profile-links">{links.map(link => safeUrl(link.url) ? <a key={link.id} href={safeUrl(link.url)} target="_blank" rel="noopener noreferrer">{link.label || "New link"}</a> : <span key={link.id}>{link.label || "New link"}</span>)}</div>
      </div>
    </div>
    <div className="bt-phone-color-controls" aria-label="Change phone preview color">
      <span>Make it your color</span>
      <div className="bt-phone-swatches">
        {colors.map(choice => <button key={choice.name} type="button" aria-label={`${choice.name} phone color`} aria-pressed={color === choice.hex} title={choice.name} className="bt-phone-swatch" style={{ backgroundColor: choice.hex }} onClick={() => setColor(choice.hex)} />)}
        <label className="bt-phone-custom-color" title="Choose a custom color"><span>Custom color</span><input type="color" value={color} onChange={event => setColor(event.target.value)} aria-label="Choose a custom phone color" /></label>
      </div>
    </div>
    <PhonePreviewEditor background={background} onBackgroundChange={setBackground} links={links} onLinksChange={setLinks} />
  </div>;
}