import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import FooterGroup from "@/components/home/FooterGroup";

const explore = [["HBCU Baddies", "/hbcu-baddies"], ["College Baddies", null], ["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["South America", "/south-america"], ["California", "/california"], ["Vegas", "/vegas"], ["DPW", "/dpw"]];
const products = [["NFC Keychains", "/#keychains"], ["NFC Tap Stickers", "/#nfc-sticker"], ["Phone-to-Phone Tap", "/#phone-tap"], ["QR Codes", "/#qr-code"], ["Custom NFC Products", "/order"]];

export default function HomeFooter() {
  const { isAuthenticated } = useAuth();
  return <footer className="border-t border-background/15 bg-transparent px-6 pb-9 pt-10 text-background" id="faq">
    <div className="mx-auto max-w-6xl">
      <div className="mb-9"><Link to="/" className="bt-nav-wordmark">BaddieTap<sup>™</sup></Link><p className="mt-2 text-xs tracking-widest text-background/65">Tap. Connect. Be Remembered.</p></div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <FooterGroup title="Explore" links={explore} />
        <FooterGroup title="Products" links={products} />
        <FooterGroup title="BaddieLink" links={[["Create Profile", isAuthenticated ? "/dashboard" : "/register"], ["Features", "/#identity"], ["Pricing", "/pricing"], ["Verified", "/#verified"], ["Login", isAuthenticated ? "/dashboard" : "/login"], ["Shorts", "/shorts"], ["Activate Card", "/register-card"]]} />
        <FooterGroup title="Company/Support" links={[["About", "/#how-it-works"], ["Help", "/help"], ["Contact", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]]} />
      </div>
      <p className="mt-9 border-t border-background/15 pt-6 text-xs text-background/65">BaddieTap shares your BaddieLink. One ecosystem, one account, one profile.</p>
    </div>
  </footer>;
}