import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Sparkles, Globe, ArrowRight } from "lucide-react";

export default function EuropeNav() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full bg-[#090608]/90 backdrop-blur-xl border-b border-[#e5989b]/20 px-4 md:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xl md:text-2xl font-serif font-bold text-[#f7f5f3] tracking-tight hover:opacity-90 transition-opacity">
            BaddieLink<span className="text-[#e5989b] italic text-sm md:text-base ml-1">Europe</span>
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-widest bg-[#e5989b]/15 text-[#f4c2c2] border border-[#e5989b]/30">
            <Globe className="w-3 h-3 text-[#e5989b]" /> EU Edition
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-[#dcd6d9]">
          <a href="#cities" className="hover:text-[#e5989b] transition-colors">Cities</a>
          <a href="#creators" className="hover:text-[#e5989b] transition-colors">Creator Picks</a>
          <a href="#muses" className="hover:text-[#e5989b] transition-colors">Muses</a>
          <a href="#perks" className="hover:text-[#e5989b] transition-colors">Euro Perks</a>
          <a href="#cards" className="hover:text-[#e5989b] transition-colors">Riviera Card</a>
          <Link to="/pricing" className="hover:text-[#e5989b] transition-colors">Plans (€)</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="text-xs font-medium text-[#b5a9b0] hover:text-[#f7f5f3] hidden sm:block transition-colors"
          >
            ← Global Home
          </Link>

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 shadow-[0_0_20px_rgba(229,152,155,0.4)] transition-all"
            >
              My Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#f7f5f3] hover:text-[#e5989b] transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 shadow-[0_0_20px_rgba(229,152,155,0.4)] transition-all"
              >
                Claim Handle <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}