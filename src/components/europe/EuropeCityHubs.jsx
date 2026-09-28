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
    rate: "€1,200 avg. booking",
    featuredCreator: "Camille Laurent",
    featuredHandle: "camilleinparis",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80"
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
    rate: "£1,400 avg. booking",
    featuredCreator: "Zara Sterling",
    featuredHandle: "zaralondon",
    photoUrl: "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80"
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
    rate: "€1,100 avg. booking",
    featuredCreator: "Sofia De Luca",
    featuredHandle: "sofiadeluca",
    photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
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
    rate: "€1,500 avg. booking",
    featuredCreator: "Elena Cruz",
    featuredHandle: "elenasound",
    photoUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80"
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
    rate: "€2,500 avg. booking",
    featuredCreator: "Amélie Fontaine",
    featuredHandle: "amelieriviera",
    photoUrl: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=600&q=80"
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
    rate: "€950 avg. booking",
    featuredCreator: "Chloé Van Der Berg",
    featuredHandle: "chloevdb",
    photoUrl: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80",
    cityPhoto: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80"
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
              <div className="w-full max-w-xs rounded-2xl bg-[#1a0e16] border border-[#e5989b]/30 overflow-hidden shadow-lg">
                {/* Creator city preview */}
                <div className="relative h-28 w-full">
                  <img
                    src={activeCity.cityPhoto}
                    alt={`${activeCity.name} vibe`}
                    className="w-full h-full object-cover brightness-[0.7]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e16] via-transparent to-black/20" />
                  <span className="absolute top-2 right-2 text-[9px] uppercase tracking-wider font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] px-2 py-0.5 rounded-full shadow-sm">
                    {activeCity.name} Pick
                  </span>
                </div>

                <div className="p-4 pt-0 text-center relative">
                  <div className="-mt-8 mx-auto w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#ffd7ba] via-[#e5989b] to-[#b5838d] shadow-md inline-block">
                    <img
                      src={activeCity.photoUrl}
                      alt={activeCity.featuredCreator}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <h4 className="font-serif text-sm font-bold text-[#f7f5f3] mt-2">
                    {activeCity.featuredCreator}
                  </h4>
                  <p className="text-[11px] text-[#e5989b]">@{activeCity.featuredHandle}</p>
                  <p className="text-[11px] text-[#bdaeb7] mt-1">
                    Verified {activeCity.name} Ambassador
                  </p>
                  
                  <a
                    href="/register"
                    className="mt-3 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] hover:brightness-110 transition-all shadow-[0_4px_16px_rgba(229,152,155,0.3)]"
                  >
                    Join {activeCity.name} Hub <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}