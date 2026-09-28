import React from "react";
import { Sparkles, Heart, Flame, ArrowUpRight, CheckCircle2 } from "lucide-react";

const BADDIE_MUSES = [
  {
    name: "Elena Cruz",
    handle: "elenasound",
    city: "Ibiza & Mallorca 🇪🇸",
    title: "Ibiza Sunset Siren",
    photoUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    vibe: "Bronzed Glam & Beach Club Resident",
    tag: "Summer 2026 Residency",
    rate: "€1.5k/set"
  },
  {
    name: "Camille Laurent",
    handle: "camilleinparis",
    city: "Paris & Cannes 🇫🇷",
    title: "Haute Couture Muse",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    vibe: "Editorial Runway & Velvet Glamour",
    tag: "Fashion Week Regular",
    rate: "€2.0k/booking"
  },
  {
    name: "Sofia De Luca",
    handle: "sofiadeluca",
    city: "Milan, Italy 🇮🇹",
    title: "Milano Atelier Siren",
    photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    vibe: "High Slit Gowns & Silk Ateliers",
    tag: "Private Salon Host",
    rate: "€2.2k/project"
  },
  {
    name: "Amélie Fontaine",
    handle: "amelieriviera",
    city: "St. Tropez & Monaco 🇲🇨",
    title: "Riviera Yacht Goddess",
    photoUrl: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=800&q=80",
    vibe: "Sun-Kissed Golden Hour & Yacht Galas",
    tag: "Monaco Elite",
    rate: "€2.8k/day"
  }
];

export default function EuropeBaddieGallery() {
  return (
    <section id="muses" className="py-20 bg-[#070406] border-b border-[#e5989b]/15 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-[#e5989b]/10 via-[#b5838d]/15 to-[#d4a373]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#ffd7ba] inline-flex items-center gap-1.5 bg-[#e5989b]/15 px-3 py-1 rounded-full border border-[#e5989b]/30">
            <Flame className="w-3.5 h-3.5 text-[#e5989b]" /> Riviera Muses • The European Baddie Standard
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-3">
            Pure European <br />
            <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
              Glamour & Allure.
            </span>
          </h2>
          <p className="text-sm text-[#bdaeb7] mt-3">
            Top creators owning their beauty, their business, and their audience with instant digital card taps and VIP booking links.
          </p>
        </div>

        {/* 4-Column Glamour Photo Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BADDIE_MUSES.map((m) => (
            <div
              key={m.handle}
              className="group relative h-[420px] rounded-3xl overflow-hidden border border-[#e5989b]/30 hover:border-[#ffd7ba] transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.85)] hover:-translate-y-2 flex flex-col justify-end p-6"
            >
              {/* Full-bleed Photo Background */}
              <img
                src={m.photoUrl}
                alt={m.name}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 brightness-[0.85] group-hover:brightness-95"
              />

              {/* Gradient Darkening Scrims */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090407] via-[#090407]/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent opacity-60" />

              {/* Top Tag Badges */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] px-2.5 py-1 rounded-full shadow-md">
                  <Sparkles className="w-3 h-3" /> {m.tag}
                </span>
                <span className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-[#e5989b]/40 flex items-center justify-center text-[#ffd7ba] group-hover:scale-110 transition-transform">
                  <Heart className="w-4 h-4 text-[#e5989b] fill-[#e5989b]/30" />
                </span>
              </div>

              {/* Bottom Creator Info Overlay */}
              <div className="relative z-10 text-left">
                <div className="flex items-center gap-1.5 text-xs text-[#ffd7ba] font-medium">
                  <span>{m.city}</span>
                  <span>•</span>
                  <span className="text-[#e5989b] font-semibold">{m.rate}</span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-[#f7f5f3] mt-1 group-hover:text-[#ffd7ba] transition-colors flex items-center gap-1.5">
                  {m.name}
                  <CheckCircle2 className="w-4 h-4 text-[#e5989b] inline-block shrink-0" />
                </h3>
                
                <p className="text-xs text-[#e5989b] font-mono">@{m.handle}</p>

                <p className="text-xs text-[#e8dfe4] mt-1.5 line-clamp-1 font-light italic opacity-90">
                  "{m.vibe}"
                </p>

                {/* Direct Action Link */}
                <a
                  href="/register"
                  className="mt-4 inline-flex items-center justify-between w-full px-4 py-2.5 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 transition-all shadow-[0_4px_16px_rgba(229,152,155,0.4)]"
                >
                  <span>Connect with {m.name.split(" ")[0]}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}