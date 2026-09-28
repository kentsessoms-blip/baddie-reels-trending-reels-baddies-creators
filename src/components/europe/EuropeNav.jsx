import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Globe, ChevronDown, Crown } from "lucide-react";

export default function EuropeNav() {
  const { isAuthenticated } = useAuth();
  const [countriesOpen, setCountriesOpen] = useState(false);

  const countriesList = [
    { name: "France", flag: "🇫🇷" },
    { name: "Italy", flag: "🇮🇹" },
    { name: "Spain", flag: "🇪🇸" },
    { name: "United Kingdom", flag: "🇬🇧" },
    { name: "Germany", flag: "🇩🇪" },
    { name: "Netherlands", flag: "🇳🇱" },
    { name: "Iceland", flag: "🇮🇸" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0a070c]/95 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link to="/europe" className="flex flex-col group leading-none">
          <div className="flex items-center gap-1">
            <span className="font-serif text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Baddie<span className="italic font-serif text-[#ff27ad]">Link</span>
            </span>
          </div>
          <span className="text-[9px] md:text-[10px] font-bold tracking-[0.35em] text-[#e8e4e8] uppercase mt-0.5 ml-0.5">
            E U R O P E
          </span>
        </Link>

        {/* Navigation Menu */}
        <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#e2dbe0]">
          <Link
            to="/europe"
            className="text-[#ff27ad] font-semibold border-b-2 border-[#ff27ad] pb-0.5"
          >
            Home
          </Link>
          <a href="#explore" className="hover:text-[#ff27ad] transition-colors">
            Creators
          </a>
          
          {/* Countries Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCountriesOpen(!countriesOpen)}
              className="flex items-center gap-1 hover:text-[#ff27ad] transition-colors"
            >
              <span>Countries</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>
            {countriesOpen && (
              <div
                className="absolute top-full left-0 mt-2 w-44 rounded-xl bg-[#130b14] border border-[#ff27ad]/30 shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                onMouseLeave={() => setCountriesOpen(false)}
              >
                {countriesList.map((c) => (
                  <a
                    key={c.name}
                    href="#explore"
                    onClick={() => setCountriesOpen(false)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#ddd] hover:text-white hover:bg-[#ff27ad]/15 transition-colors"
                  >
                    <span>{c.flag}</span>
                    <span>{c.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <a href="#card-showcase" className="hover:text-[#ff27ad] transition-colors">
            Shop
          </a>
          <a href="#community" className="hover:text-[#ff27ad] transition-colors">
            Events
          </a>
          <a href="#explore" className="hover:text-[#ff27ad] transition-colors">
            Travel
          </a>
          <Link to="/pricing" className="hover:text-[#ff27ad] transition-colors">
            Blog
          </Link>
        </nav>

        {/* Right CTA / Language */}
        <div className="flex items-center gap-3">
          {/* Language selector */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#ccc] hover:text-white cursor-pointer px-2 py-1 rounded-md">
            <Globe className="w-3.5 h-3.5 text-[#ff27ad]" />
            <span className="font-semibold text-[12px]">EN</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </div>

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] shadow-[0_4px_18px_rgba(255,39,173,0.4)] transition-all"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold text-white bg-[#ff27ad] hover:bg-[#ff47be] hover:scale-[1.02] shadow-[0_4px_20px_rgba(255,39,173,0.45)] transition-all"
            >
              Join Now <span className="text-sm">→</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}