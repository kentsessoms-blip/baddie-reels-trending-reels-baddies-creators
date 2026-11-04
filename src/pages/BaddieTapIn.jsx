import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Nfc } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import TapInHero from "@/components/tapin/TapInHero";
import TapInSteps from "@/components/tapin/TapInSteps";
import "@/components/tapin/tap-in.css";

export default function BaddieTapIn() {
  const { isAuthenticated } = useAuth();
  const destination = isAuthenticated ? "/dashboard" : "/register";
  const hostname = window.location.hostname.toLowerCase().replace(/^www\./, "");
  useSeoMeta({ title: "BaddieTap In | Make Every Connection Count", description: "Turn a real-life introduction into a lasting connection. Create your free profile and share your links by QR code or an optional NFC tap product.", path: "/tap-in", canonicalUrl: hostname === "baddiestapin.com" ? "https://baddiestapin.com/" : undefined, image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/339f936a6_generated_image.png", imageAlt: "Creator holding a BaddieTap NFC card" });
  return <div className="ti-page">
    <header className="ti-header">
      <Link to={hostname === "baddiestapin.com" ? "/" : "/tap-in"} className="ti-brand" aria-label="BaddieTap In home">BaddieTap<span>in.</span></Link>
      <nav aria-label="Tap In navigation"><a href="#how-it-works">How it works</a><Link to={isAuthenticated ? "/dashboard" : "/login"}>{isAuthenticated ? "My account" : "Log in"}<ArrowUpRight size={15} /></Link></nav>
    </header>
    <main>
      <TapInHero destination={destination} signedIn={isAuthenticated} />
      <TapInSteps />
      <section className="ti-invitation">
        <Nfc size={30} aria-hidden="true" /><p className="ti-kicker">YOUR NEXT CONNECTION STARTS HERE</p>
        <h2>Make your introduction<br /><em>unforgettable.</em></h2>
        <p>Your profile comes first. The card is optional.</p>
        <Link className="ti-button" to={destination}>{isAuthenticated ? "Open my profile tools" : "Create my free profile"}<ArrowUpRight size={18} /></Link>
        <Link className="ti-text-link" to="/tap">Explore BaddieTap products <ArrowUpRight size={16} /></Link>
      </section>
    </main>
    <footer className="ti-footer"><div><span className="ti-brand">BaddieTap<span>in.</span></span><p>A BaddieTap experience. Your world, one connection closer.</p></div><nav aria-label="Legal and support"><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav><small>© {new Date().getFullYear()} BaddieTap</small></footer>
  </div>;
}