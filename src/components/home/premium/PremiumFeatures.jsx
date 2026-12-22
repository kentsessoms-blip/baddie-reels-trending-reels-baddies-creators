import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BarChart3, CalendarDays, Film, Link2, Palette, QrCode, ShoppingBag } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const STYLES = [
  { name: "Midnight", bg: "#18111c", accent: "#fc85cb", text: "#fff", image: "0%" },
  { name: "Rose", bg: "#f0dbd7", accent: "#9e315c", text: "#291522", image: "50%" },
  { name: "Editorial", bg: "#201e27", accent: "#e6b87a", text: "#fff", image: "100%" },
];

export default function PremiumFeatures() {
  const { user } = useAuth();
  const [style, setStyle] = useState(0);
  const selected = STYLES[style];
  const features = [
    { Icon: Link2, title: "Social & custom links", description: "Social profiles, websites, music, affiliate links and more.", to: "/link-in-bio" },
    { Icon: Film, title: "Reels & discovery", description: "Show your content and connect it to your creator profile.", to: "/reels" },
    { Icon: ShoppingBag, title: "Shop & monetize", description: "Feature products, services and payment links.", to: "/pricing" },
    { Icon: CalendarDays, title: "Bookings", description: "Give visitors a clear way to book your services.", to: "/features" },
    { Icon: BarChart3, title: "Creator analytics", description: "Understand how people interact with your profile and links.", to: "/pricing" },
    { Icon: QrCode, title: "QR & BaddieTap", description: "Connect your physical NFC card with your digital profile.", to: "/tap" },
  ];
  return (
    <>
      <section className="pr-section pr-template-section" id="pr-templates">
        <div className="pr-wrap pr-template-layout">
          <div>
            <h2>Make it <em>unmistakably yours.</em></h2>
            <p className="pr-section-desc">Choose your look, add your links and bring your personality to your page. Try a sample style below.</p>
            <div className="pr-template-options" aria-label="Preview example styles">{STYLES.map((item, index) => <button type="button" key={item.name} aria-pressed={style === index} onClick={() => setStyle(index)}><span style={{background: item.bg, borderColor: item.accent}} />{item.name}</button>)}</div>
            <Link className="pr-btn" to={user ? "/page-designer" : "/register"}><Palette size={17} /> Customize your page</Link>
            <Link className="pr-template-more" to="/pricing">See premium features <ArrowUpRight size={15} /></Link>
          </div>
          <div className="pr-template-preview" style={/** @type {import("react").CSSProperties} */ ({background: selected.bg, color: selected.text, "--sample-accent": selected.accent})} aria-label={selected.name + " example style"}>
            <div className="pr-template-avatar" style={{backgroundPosition: selected.image + " 25%"}} />
            <h3>Your name</h3><p>@yourname · Example preview</p>
            {[{Icon: Link2, label: "My socials"}, {Icon: ShoppingBag, label: "Shop my favorites"}, {Icon: Film, label: "My latest Reel"}, {Icon: CalendarDays, label: "Book me"}].map(({Icon,label}) => <div className="pr-sample-link" key={label}><Icon size={17}/>{label}<ArrowUpRight size={15}/></div>)}
          </div>
        </div>
      </section>
      <section className="pr-section" id="pr-features">
        <div className="pr-wrap">
          <h2>More than a link in bio.</h2><p className="pr-section-desc">Everything you need to grow your brand, in one place.</p>
          <div className="pr-features">{features.map(({Icon,title,description,to}) => <Link className="pr-feature" key={title} to={to}><div className="pr-glyph"><Icon size={21} aria-hidden="true" /></div><h3>{title}</h3><p>{description}</p><ArrowUpRight size={17} className="pr-feature-arrow" aria-hidden="true" /></Link>)}</div>
        </div>
      </section>
    </>
  );
}
