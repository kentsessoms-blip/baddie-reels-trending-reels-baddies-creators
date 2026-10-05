import React from "react";
import { Link } from "react-router-dom";

const groups = [
  { title: "Explore", links: [["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["California", "/california"], ["Vegas", "/vegas"], ["HBCU Baddies", "/hbcu-baddies"]] },
  { title: "Products", links: [["NFC Cards & Keychains", "/order"], ["Activate My Card", "/register-card"], ["Phone Sticker", "/#tap-offer"]] },
  { title: "BaddieLink", links: [["Create Profile", "/register"], ["Features", "/#features"], ["Pricing", "/pricing"], ["Shorts", "/shorts"], ["AI Assistant", "/jasmine"], ["Login", "/login"]] },
  { title: "Support", links: [["Help Center", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]] },
];

export default function HomeFooter() {
  return <footer className="border-t border-white/8 bg-[#050505] px-6 pb-9 pt-12 text-white" id="footer">
    <div className="mx-auto max-w-6xl">
      <div className="mb-9"><Link to="/" className="bt-nav-wordmark">BaddieLink<sup>™</sup></Link><p className="mt-2 text-xs tracking-widest text-white/45">Your Link. Your Look. Your World.</p></div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-white/80">{g.title}</h3>
            <div className="flex flex-col gap-2.5">
              {g.links.map(([label, to]) => <Link key={label} to={to} className="text-sm text-white/55 hover:text-white transition focus:outline-none focus-visible:text-white focus-visible:underline">{label}</Link>)}
            </div>
          </nav>
        ))}
      </div>
      <p className="mt-9 border-t border-white/8 pt-6 text-xs text-white/40">© {new Date().getFullYear()} BaddieLink. One link. One profile. Every way to connect.</p>
    </div>
  </footer>;
}