import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Crown } from "lucide-react";

export default function AfricaFooter() {
  return (
    <footer className="bg-[#070508] border-t border-white/10 pt-16 pb-12 text-[#b8aeb7]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Banner CTA */}
        <div className="rounded-3xl p-8 sm:p-12 mb-16 bg-gradient-to-r from-[#240a1b] via-[#150611] to-[#0c040a] border border-[#ff27ad]/35 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#ff27ad]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center justify-center gap-2 mb-2 text-xs uppercase tracking-[0.25em] text-[#ff80cc] font-bold">
            <Crown className="w-3.5 h-3.5 text-[#ff27ad] fill-[#ff27ad]" />
            <span>JOIN THE AFRICAN ELITE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-1 mb-4 leading-tight">
            Share. Connect. Follow. <br className="hidden sm:block" />
            <span className="font-serif italic text-[#ff27ad]">Level up. Africa, it's your turn.</span>
          </h2>

          <p className="text-sm text-[#d4c8d2] max-w-xl mx-auto mb-8 font-light leading-relaxed">
            Discover amazing creators, events, and shopping from across Africa. Claim your BaddieLink handle and unite your audience in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] hover:scale-[1.02] shadow-[0_4px_22px_rgba(255,39,173,0.4)] transition-all"
            >
              Join BaddieLink Africa <ArrowRight className="w-4 h-4 ml-0.5" />
            </Link>
            <span className="text-sm font-semibold text-[#d4c8d2]">baddie.africa</span>
            <Link
              to="/order"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/20 transition-all"
            >
              Order NFC Card
            </Link>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="space-y-3">
            <Link to="/africa" className="flex flex-col group leading-none">
              <span className="font-serif text-2xl font-extrabold text-white tracking-tight">
                Baddie<span className="italic text-[#ff27ad]">Link</span>
              </span>
              <span className="text-[9px] font-bold tracking-[0.35em] text-[#d6cbd4] uppercase mt-1">
                A F R I C A
              </span>
            </Link>
            <p className="text-xs text-[#a798a0] leading-relaxed pt-1">
              The ultimate creator profile and digital NFC card platform for Africa.
            </p>
            <p className="text-[11px] text-[#ff80cc] flex items-center gap-1.5 font-medium">
              <span>🌍</span> Lagos · Accra · Nairobi · Cape Town · Cairo · Marrakech
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">Explore</p>
            <ul className="space-y-2 text-xs">
              <li><a href="#explore" className="hover:text-[#ff27ad] transition-colors">Nigeria 🇳🇬</a></li>
              <li><a href="#explore" className="hover:text-[#ff27ad] transition-colors">Ghana 🇬🇭</a></li>
              <li><a href="#explore" className="hover:text-[#ff27ad] transition-colors">Kenya 🇰🇪</a></li>
              <li><a href="#explore" className="hover:text-[#ff27ad] transition-colors">South Africa 🇿🇦</a></li>
              <li><a href="#explore" className="hover:text-[#ff27ad] transition-colors">Egypt & Morocco 🇪🇬 🇲🇦</a></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">Platform</p>
            <ul className="space-y-2 text-xs">
              <li><Link to="/register" className="hover:text-[#ff27ad] transition-colors">Create Your Profile</Link></li>
              <li><Link to="/order" className="hover:text-[#ff27ad] transition-colors">Custom NFC Card</Link></li>
              <li><Link to="/pricing" className="hover:text-[#ff27ad] transition-colors">Plans & Pricing ($)</Link></li>
              <li><Link to="/" className="hover:text-[#ff27ad] transition-colors">Global Home (US)</Link></li>
              <li><Link to="/europe" className="hover:text-[#ff27ad] transition-colors">Europe Edition 🇪🇺</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">Legal & Support</p>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy-policy" className="hover:text-[#ff27ad] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-use" className="hover:text-[#ff27ad] transition-colors">Terms of Service</Link></li>
              <li><span className="text-[11px] text-[#a798a0]">Multi-Currency Support ($ / ₦ / ₵ / R)</span></li>
              <li><span className="text-[11px] text-[#a798a0]">Express Delivery Across Africa</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9d929b]">
          <p>© 2026 BaddieLink Africa. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Africa Connects <span className="text-white font-medium">Beautiful People</span>
            <Heart className="w-3.5 h-3.5 text-[#ff27ad] inline fill-[#ff27ad]" />
          </p>
        </div>

      </div>
    </footer>
  );
}