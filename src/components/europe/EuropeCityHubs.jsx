import React, { useState } from "react";
import { MapPin, Users, Calendar, ArrowUpRight } from "lucide-react";

const CITIES = [
  {
    id: "paris",
    name: "Paris",
    country: "France",
    flag: "🇫🇷",
    tagline: "Haute couture, fashion week & gallery soirées",
    creators: "1,240+",
    vibe: "Editorial Elegance",
    hotspot: "Le Marais & Place Vendôme",
    rate: "€1,200 avg. booking"
  },
  {
    id: "london",
    name: "London",
    country: "United Kingdom",
    flag: "🇬🇧",
    tagline: "Mayfair private clubs, creative studios & luxury PR",
    creators: "1,850+",
    vibe: "Cosmopolitan Chic",
    hotspot: "Soho, Mayfair & Chelsea",
    rate: "£1,400 avg. booking"
  },
  {
    id: "milan",
    name: "Milan",
    country: "Italy",
    flag: "🇮🇹",
    tagline: "Runway shows, design salons & atelier connections",
    creators: "980+",
    vibe: "High Glamour",
    hotspot: "Quadrilatero della Moda",
    rate: "€1,100 avg. booking"
  },
  {
    id: "ibiza",
    name: "Ibiza & Mallorca",
    country: "Spain",
    flag: "🇪🇸",
    tagline: "Sunset DJ sets, yacht parties & beach clubs",
    creators: "750+",
    vibe: "Riviera Bohemian",
    hotspot: "Cala Jondal & Marina Botafoch",
    rate: "€1,500 avg. booking"
  },
  {
    id: "monaco",
    name: "Monaco & Cannes",
    country: "Riviera",
    flag: "🇲🇨",
    tagline: "Grand Prix soirées, yacht galas & film festival galas",
    creators: "510+",
    vibe: "Billionaire Luxe",
    hotspot: "Monte-Carlo Harbour",
    rate: "€2,500 avg. booking"
  },
  {
    id: "berlin",
    name: "Berlin",
    country: "Germany",
    flag: "🇩🇪",
    tagline: "Techno underground, modern art & avant-garde fashion",
    creators: "890+",
    vibe: "Dark Avant-Garde",
    hotspot: "Mitte & Kreuzberg",
    rate: "€950 avg. booking"
  }
];

export default function EuropeCityHubs() {
  const [activeCity, setActiveCity] = useState(CITIES[0]);

  return (
    <section id="cities" className="py-20 bg-[#070406] border-y border-[#e5989b]/15 relative">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#e5989b]">
            European Capital Hubs
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-2">
            Wherever Europe gathers, <br />
            <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
              your link is ready.
            </span>
          </h2>
          <p className="text-sm text-[#bdaeb7] mt-3">
            Explore curated hubs across European hotspots with seamless contact exchange, local currency payouts, and event verification.
          </p>
        </div>

        {/* City Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {CITIES.map((city) => (
            <button
              key={city.id}
              onClick={() => setActiveCity(city)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-2 ${
                activeCity.id === city.id
                  ? "bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] text-[#140a10] shadow-[0_0_20px_rgba(229,152,155,0.4)] scale-105"
                  : "bg-[#140c12] text-[#dcd6d9] border border-[#e5989b]/25 hover:border-[#e5989b]/60"
              }`}
            >
              <span>{city.flag}</span>
              <span>{city.name}</span>
            </button>
          ))}
        </div>

        {/* Active City Featured Highlight Card */}
        <div className="max-w-4xl mx-auto rounded-3xl p-6 md:p-8 bg-gradient-to-br from-[#1b0e17] via-[#120a10] to-[#0a0508] border border-[#e5989b]/35 shadow-[0_20px_50px_rgba(0,0,0,0.7)] relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#e5989b]/15 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4 text-left">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeCity.flag}</span>
                <h3 className="font-serif text-2xl md:text-3xl font-bold text-[#f7f5f3]">
                  {activeCity.name}, {activeCity.country}
                </h3>
              </div>

              <p className="text-sm text-[#ffd7ba] font-medium italic">
                "{activeCity.tagline}"
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[#e5989b]/20">
                  <p className="text-[#a899a1] text-[10px] uppercase tracking-wider">Aesthetic Vibe</p>
                  <p className="font-semibold text-[#f7f5f3] mt-0.5">{activeCity.vibe}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[#e5989b]/20">
                  <p className="text-[#a899a1] text-[10px] uppercase tracking-wider">Local Hotspots</p>
                  <p className="font-semibold text-[#f7f5f3] mt-0.5">{activeCity.hotspot}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#bdaeb7]">
                <span className="flex items-center gap-1.5 text-[#ffd7ba]">
                  <Users className="w-3.5 h-3.5 text-[#e5989b]" /> {activeCity.creators} verified creators
                </span>
                <span className="flex items-center gap-1.5 text-[#ffd7ba]">
                  <Calendar className="w-3.5 h-3.5 text-[#e5989b]" /> {activeCity.rate}
                </span>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col justify-center items-center md:items-end">
              <div className="w-full max-w-xs p-5 rounded-2xl bg-[#1e101a]/80 border border-[#e5989b]/30 text-center space-y-3">
                <p className="text-[11px] uppercase tracking-wider text-[#ffd7ba] font-bold">
                  Represent {activeCity.name}
                </p>
                <p className="text-xs text-[#dcd6d9]">
                  Get your official European profile slug and regional verification badge.
                </p>
                <a
                  href="/register"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] hover:brightness-110 transition-all shadow-[0_4px_16px_rgba(229,152,155,0.3)]"
                >
                  Join {activeCity.name} Hub <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}