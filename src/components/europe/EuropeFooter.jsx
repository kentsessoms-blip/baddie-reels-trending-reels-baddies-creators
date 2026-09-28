import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Heart } from "lucide-react";

export default function EuropeFooter() {
  return (
    <footer className="bg-[#050304] border-t border-[#e5989b]/20 pt-16 pb-12 text-[#bdaeb7]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Banner CTA */}
        <div className="rounded-3xl p-8 sm:p-12 mb-16 bg-gradient-to-r from-[#291322] via-[#1a0a15] to-[#12070e] border border-[#e5989b]/40 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#ffd7ba]/10 rounded-full blur-3xl pointer-events-none" />
          
          <span className="text-xs uppercase tracking-widest font-semibold text-[#ffd7ba]">
            The Riviera Rose Gold Standard
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-2 mb-4">
            Own Your Place in Europe's <br />
            <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
              Creator Circle.
            </span>
          </h2>
          <p className="text-sm text-[#cdc3c8] max-w-xl mx-auto mb-8 font-light">
            Claim your username before fashion week. Join models, artists, and creators monetizing across Paris, London, Milan, and Ibiza.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 shadow-[0_8px_24px_rgba(229,152,155,0.4)] transition-all"
            >
              Get Your Free Euro Handle <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs font-semibold text-[#f7f5f3] bg-[#1a0f16] border border-[#e5989b]/35 hover:bg-[#251520] transition-all"
            >
              View Pro Membership (€)
            </Link>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="space-y-3">
            <p className="font-serif text-xl font-bold text-[#f7f5f3]">
              BaddieLink<span className="text-[#e5989b] italic text-sm ml-1">Europe</span>
            </p>
            <p className="text-xs text-[#a798a0] leading-relaxed">
              The European digital business card and creator profile ecosystem. Riviera Rose Gold Edition.
            </p>
            <p className="text-[11px] text-[#e5989b] flex items-center gap-1">
              <span>🇪🇺</span> Curated across Paris, London, Milan & Ibiza
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffd7ba] mb-3">Hotspots</p>
            <ul className="space-y-2 text-xs">
              <li><a href="#cities" className="hover:text-[#ffd7ba] transition-colors">Paris Hub 🇫🇷</a></li>
              <li><a href="#cities" className="hover:text-[#ffd7ba] transition-colors">London Hub 🇬🇧</a></li>
              <li><a href="#cities" className="hover:text-[#ffd7ba] transition-colors">Milan Hub 🇮🇹</a></li>
              <li><a href="#cities" className="hover:text-[#ffd7ba] transition-colors">Ibiza Hub 🇪🇸</a></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffd7ba] mb-3">Platform</p>
            <ul className="space-y-2 text-xs">
              <li><Link to="/register" className="hover:text-[#ffd7ba] transition-colors">Digital Identity & QR</Link></li>
              <li><Link to="/pricing" className="hover:text-[#ffd7ba] transition-colors">Euro Pricing & Pro</Link></li>
              <li><Link to="/login" className="hover:text-[#ffd7ba] transition-colors">Creator Dashboard</Link></li>
              <li><Link to="/" className="hover:text-[#ffd7ba] transition-colors">Global Edition (US)</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffd7ba] mb-3">Legal & Privacy</p>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy-policy" className="hover:text-[#ffd7ba] transition-colors">GDPR & Privacy Policy</Link></li>
              <li><Link to="/terms-of-use" className="hover:text-[#ffd7ba] transition-colors">Terms of Service</Link></li>
              <li><span className="text-[11px] text-[#a798a0]">18+ Content Compliant</span></li>
              <li><span className="text-[11px] text-[#a798a0]">EUR (€) Direct Bank Payouts</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#e5989b]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a798a0]">
          <p>© 2026 BaddieLink Europe. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Curated with <Heart className="w-3.5 h-3.5 text-[#e5989b] inline fill-[#e5989b]" /> for Europe's finest creators.
          </p>
        </div>

      </div>
    </footer>
  );
}