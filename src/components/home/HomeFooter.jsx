import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import FooterGroup from "@/components/home/FooterGroup";

const explore = [["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["California", "/california"], ["Vegas", "/vegas"], ["HBCU Baddies", "/hbcu-baddies"]];
const products = [["NFC Cards & Keychains", "/order"], ["Activate My Card", "/register-card"], ["Phone Sticker", "/#tap-offer"]];
const baddielink = [["Create Profile", "/register"], ["Features", "/#features"], ["Pricing", "/pricing"], ["Shorts", "/shorts"], ["AI Assistant", "/jasmine"], ["Login", "/login"]];

export default function HomeFooter() {
  const { isAuthenticated } = useAuth();
  return <footer className="border-t border-white/8 bg-[#050505] px-6 pb-9 pt-12 text-white" id="footer">
    <div className="mx-auto max-w-6xl">
      <div className="mb-9"><Link to="/" className="bt-nav-wordmark">BaddieLink<sup>™</sup></Link><p className="mt-2 text-xs tracking-widest text-white/45">Your Link. Your Look. Your World.</p></div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <FooterGroup title="Explore" links={explore} />
        <FooterGroup title="Products" links={products} />
        <FooterGroup title="BaddieLink" links={baddielink} />
        <FooterGroup title="Support" links={[["Help Center", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]]} />
      </div>
      <p className="mt-9 border-t border-white/8 pt-6 text-xs text-white/40">© {new Date().getFullYear()} BaddieLink. One link. One profile. Every way to connect.</p>
    </div>
  </footer>;
}