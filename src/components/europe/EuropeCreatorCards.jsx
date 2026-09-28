import React from "react";
import { Instagram, Music, Camera, CheckCircle2, Globe, Sparkles } from "lucide-react";

const SPOTLIGHT_CREATORS = [
  {
    name: "Camille Laurent",
    handle: "camilleinparis",
    location: "Paris, France 🇫🇷",
    category: "Haute Couture & Editorial",
    initials: "CL",
    bgGradient: "from-[#381a28] to-[#120810]",
    accentColor: "#e5989b",
    bio: "Runway model & digital editorial producer. Milan & Paris Fashion Week regular.",
    stats: "280K followers • €1.5k/collab",
    links: ["Fashion Week Schedule", "Press Kit 2026", "VIP Direct Message"]
  },
  {
    name: "Sofia De Luca",
    handle: "sofiadeluca",
    location: "Milan, Italy 🇮🇹",
    category: "Luxury Lifestyle & Design",
    initials: "SD",
    bgGradient: "from-[#2f1f1a] to-[#0f0907]",
    accentColor: "#d4a373",
    bio: "Creative Director at Studio Milano. Curating Mediterranean interiors and Milan soirées.",
    stats: "195K followers • €2.2k/project",
    links: ["Milan Atelier Bookings", "Brand Partnership Deck", "Private Gallery RSVP"]
  },
  {
    name: "Elena Cruz",
    handle: "elenasound",
    location: "Ibiza & Berlin 🇪🇸🇩🇪",
    category: "DJ, Music & Nightlife",
    initials: "EC",
    bgGradient: "from-[#33112a] to-[#0c0409]",
    accentColor: "#f4a261",
    bio: "Deep melodic techno resident in Ibiza. Summer 2026 European festival schedule open.",
    stats: "410K streams • Ibiza Resident",
    links: ["Listen on Soundcloud", "Summer 2026 Tour Dates", "VIP Table Inquiries"]
  },
  {
    name: "Zara Sterling",
    handle: "zaralondon",
    location: "London & Monaco 🇬🇧🇲🇨",
    category: "Luxury Travel & Concierge",
    initials: "ZS",
    bgGradient: "from-[#25152a] to-[#0a050e]",
    accentColor: "#e29578",
    bio: "Mayfair hostess & bespoke Mediterranean yacht charter consultant.",
    stats: "140K followers • Mayfair Elite",
    links: ["Cannes & Monaco Charters", "Private Concierge WhatsApp", "Editorial Portfolio"]
  }
];

export default function EuropeCreatorCards() {
  return (
    <section id="creators" className="py-24 bg-[#090608] relative">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <span className="text-xs uppercase tracking-widest font-semibold text-[#e5989b] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Featured Spotlights
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-2">
              Meet the creators who <br />
              <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
                own their European identity.
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#bdaeb7] max-w-md">
            Built with instant Euro payouts, customizable Riviera themes, and one-tap booking tools tailored to Europe's luxury culture.
          </p>
        </div>

        {/* Creator Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SPOTLIGHT_CREATORS.map((c) => (
            <div
              key={c.handle}
              className="rounded-3xl p-6 bg-gradient-to-b from-[#160d14] via-[#10080d] to-[#090407] border border-[#e5989b]/25 hover:border-[#e5989b]/60 transition-all hover:-translate-y-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.6)] flex flex-col justify-between group"
            >
              <div>
                {/* Header: Avatar + Verified Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl p-0.5 bg-gradient-to-tr from-[#ffd7ba] via-[#e5989b] to-[#b5838d] shadow-md">
                    <div className="w-full h-full rounded-[14px] bg-[#1a0f18] flex items-center justify-center font-serif font-bold text-lg text-[#ffd7ba]">
                      {c.initials}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ffd7ba] bg-[#e5989b]/15 px-2.5 py-1 rounded-full border border-[#e5989b]/30">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#e5989b]" /> EU Verified
                  </span>
                </div>

                <h3 className="font-serif text-lg font-bold text-[#f7f5f3] group-hover:text-[#ffd7ba] transition-colors">
                  {c.name}
                </h3>
                <p className="text-xs text-[#e5989b] font-medium">@{c.handle}</p>
                <p className="text-[11px] text-[#a798a0] mt-0.5">{c.location}</p>

                <p className="text-xs text-[#dcd6d9] mt-3 leading-relaxed font-light">
                  {c.bio}
                </p>

                {/* Simulated links preview */}
                <div className="mt-5 space-y-1.5">
                  {c.links.map((link, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-[#e8dfe4] flex items-center justify-between"
                    >
                      <span className="truncate">{link}</span>
                      <span className="text-[#e5989b] opacity-60 group-hover:opacity-100 transition-opacity">→</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats Footer */}
              <div className="mt-6 pt-4 border-t border-[#e5989b]/15 flex items-center justify-between text-[11px] text-[#ffd7ba] font-medium">
                <span>{c.stats}</span>
                <span className="text-[10px] text-[#bdaeb7] uppercase tracking-wider">BaddieLink</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}