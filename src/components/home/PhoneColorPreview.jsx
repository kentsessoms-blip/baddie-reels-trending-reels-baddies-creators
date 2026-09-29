import React, { useState } from "react";
import { Gem } from "lucide-react";
import "@/components/home/PhoneColorPreview.css";

const links = ["Instagram", "TikTok", "Snapchat", "Shop My Look", "Book Me", "My Store", "Tip Me", "Work With Me"];
const colors = [
  { name: "Pink", hex: "#fa2d9b" },
  { name: "Purple", hex: "#a879ef" },
  { name: "Teal", hex: "#29c9b9" },
  { name: "Gold", hex: "#d8ae60" },
  { name: "Blue", hex: "#6d9df4" },
];

export default function PhoneColorPreview() {
  const [color, setColor] = useState(colors[0].hex);
  return <div className="bt-phone-customizer">
    <div className="bt-profile-phone bt-color-phone" style={{ "--preview-accent": color }}>
      <div className="bt-phone-speaker" />
      <div className="bt-profile-screen">
        <div className="bt-phone-avatar">J</div>
        <h3>@yourname <span className="bt-diamond-badge"><Gem /></span></h3>
        <p className="bt-verified-copy">VERIFIED BADDIE</p>
        <p className="bt-demo-bio">Your beauty. Your business. Your world.</p>
        <div className="bt-profile-links">{links.map(label => <span key={label}>{label}</span>)}</div>
      </div>
    </div>
    <div className="bt-phone-color-controls" aria-label="Change phone preview color">
      <span>Make it your color</span>
      <div className="bt-phone-swatches">
        {colors.map(choice => <button key={choice.name} type="button" aria-label={`${choice.name} phone color`} aria-pressed={color === choice.hex} title={choice.name} className="bt-phone-swatch" style={{ backgroundColor: choice.hex }} onClick={() => setColor(choice.hex)} />)}
        <label className="bt-phone-custom-color" title="Choose a custom color"><span>Custom color</span><input type="color" value={color} onChange={event => setColor(event.target.value)} aria-label="Choose a custom phone color" /></label>
      </div>
    </div>
  </div>;
}