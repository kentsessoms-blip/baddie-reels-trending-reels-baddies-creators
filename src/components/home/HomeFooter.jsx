import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import FooterGroup from "@/components/home/FooterGroup";

const regions = [["Africa", "/africa"], ["Asia", "/asia"], ["Europe", "/europe"], ["South America", "/south-america"], ["North America", "/"]];
const featured = [["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["Miami", "/florida/miami"]];

export default function HomeFooter() {
  const { isAuthenticated } = useAuth();
  return <footer className="border-t border-background/15 bg-transparent px-6 pb-9 pt-10 text-background sm:px-10" id="faq">
    <div className="mx-auto max-w-6xl">
      <div className="mb-9"><Link to="/" className="bt-nav-wordmark">BaddieLink<sup>™</sup></Link><p className="mt-2 text-xs tracking-widest text-background/65">Share · Connect · Follow · Level Up</p></div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <FooterGroup title="Explore" links={[[isAuthenticated ? "My BaddieLink" : "Create Profile", isAuthenticated ? "/dashboard" : "/register"], ["Features", "/#identity"], ["Verified", "/#verified"], ["NFC + QR", "/tap"]]} />
        <FooterGroup title="Around the World" links={regions} />
        <FooterGroup title="Featured Cities & States" links={featured} />
      </div>
      <div className="mt-9 border-t border-background/15 pt-6"><p className="text-sm text-background/70" aria-label="Social platforms">Instagram · TikTok · YouTube</p><nav aria-label="Legal" className="mt-5 flex flex-wrap gap-x-6 gap-y-3"><Link to="/privacy-policy" className="text-sm text-background/70 hover:text-background">Privacy Policy</Link><Link to="/terms-of-use" className="text-sm text-background/70 hover:text-background">Terms of Use</Link></nav></div>
    </div>
  </footer>;
}