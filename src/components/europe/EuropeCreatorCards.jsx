import React, { useState } from "react";
import { Instagram, Music, Camera, CheckCircle2, Globe, Sparkles } from "lucide-react";

const SPOTLIGHT_CREATORS = [
  {
    name: "Camille Laurent",
    handle: "camilleinparis",
    location: "Paris, France 🇫🇷",
    category: "Haute Couture & Editorial",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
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
    photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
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
    photoUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80",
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
    photoUrl: "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=600&q=80",
    bgGradient: "from-[#25152a] to-[#0a050e]",
    accentColor: "#e29578",
    bio: "Mayfair hostess & bespoke Mediterranean yacht charter consultant.",
    stats: "140K followers • Mayfair Elite",
    links: ["Cannes & Monaco Charters", "Private Concierge WhatsApp", "Editorial Portfolio"]
  },
  {
    name: "Alessia Rossi",
    handle: "alessiarossi",
    location: "Rome & Florence 🇮🇹",
    category: "Jewelry Atelier & Fine Art",
    photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1513094735237-8f2714d57c13?auto=format&fit=crop&w=600&q=80",
    bgGradient: "from-[#321c25] to-[#11090f]",
    accentColor: "#e5989b",
    bio: "Heritage Italian goldsmithing & high jewelry curation for European galas.",
    stats: "185K followers • Florence Guild",
    links: ["Private Atelier Viewings", "Bespoke Jewelry Inquiries", "Milan Salon RSVP"]
  },
  {
    name: "Chloé Van Der Berg",
    handle: "chloevdb",
    location: "Amsterdam & Antwerp 🇳🇱🇧🇪",
    category: "Avant-Garde Fashion & Creative Dir",
    photoUrl: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80",
    bgGradient: "from-[#281a17] to-[#0c0807]",
    accentColor: "#d4a373",
    bio: "Sculptural silhouette designer and creative producer for European underground labels.",
    stats: "210K followers • €1.8k/campaign",
    links: ["Fall/Winter Lookbook", "Creative Directing Deck", "Studio Studio Consultation"]
  },
  {
    name: "Amélie Fontaine",
    handle: "amelieriviera",
    location: "Cannes & St. Tropez 🇫🇷",
    category: "Riviera Sun, Wellness & Spa",
    photoUrl: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80",
    bgGradient: "from-[#341829] to-[#12070e]",
    accentColor: "#f4a261",
    bio: "Holistic glow coach & wellness retreats host across the French Riviera coastline.",
    stats: "320K followers • Riviera Resident",
    links: ["St. Tropez Retreat 2026", "Hydration & Glow Rituals", "Press & Sponsorships"]
  },
  {
    name: "Vivienne Meyer",
    handle: "viviennemeyer",
    location: "Zurich & St. Moritz 🇨🇭",
    category: "Alpine Luxury & Private Socials",
    photoUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=500&q=80",
    coverUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
    bgGradient: "from-[#221727] to-[#0b080f]",
    accentColor: "#e29578",
    bio: "Boutique private wealth events organizer, winter polo ambassador & lifestyle columnist.",
    stats: "165K followers • Swiss Private Elite",
    links: ["St. Moritz Gala Guestlist", "Alpine Club WhatsApp", "Brand Advisory Services"]
  }
];

export default function EuropeCreatorCards() {
  const [filter, setFilter] = useState("all");

  const categories = [
    { id: "all", label: "All Curated Picks" },
    { id: "fashion", label: "Fashion & Editorial" },
    { id: "luxury", label: "Luxury & Lifestyle" },
    { id: "music", label: "Music & Nightlife" },
    { id: "travel", label: "Travel & Wellness" },
  ];

  const filteredCreators = SPOTLIGHT_CREATORS.filter((c) => {
    if (filter === "all") return true;
    if (filter === "fashion") return c.category.includes("Fashion") || c.category.includes("Couture");
    if (filter === "luxury") return c.category.includes("Luxury") || c.category.includes("Jewelry") || c.category.includes("Socials");
    if (filter === "music") return c.category.includes("Music") || c.category.includes("DJ");
    if (filter === "travel") return c.category.includes("Travel") || c.category.includes("Wellness");
    return true;
  });

  return (
    <section id="creators" className="py-24 bg-[#090608] relative">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs uppercase tracking-widest font-semibold text-[#e5989b] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Editorial Spotlights • European Baddie Picks
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-2">
              Curated European <br />
              <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
                Creator Picks & Icons.
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#bdaeb7] max-w-md">
            Discover verified European women leading fashion, sound, and luxury concierge — powered by custom Riviera themes and NFC tap cards.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
                filter === cat.id
                  ? "bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] text-[#140a10] shadow-[0_0_18px_rgba(229,152,155,0.4)]"
                  : "bg-[#140c12] text-[#dcd6d9] border border-[#e5989b]/25 hover:border-[#e5989b]/60"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Creator Grid with Cover Photos & Portrait Pics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCreators.map((c) => (
            <div
              key={c.handle}
              className="rounded-3xl overflow-hidden bg-gradient-to-b from-[#180e16] via-[#110910] to-[#0a0509] border border-[#e5989b]/25 hover:border-[#e5989b]/60 transition-all hover:-translate-y-1.5 shadow-[0_16px_36px_rgba(0,0,0,0.65)] flex flex-col justify-between group"
            >
              <div>
                {/* Cover Photo Header */}
                <div className="relative h-28 w-full overflow-hidden">
                  <img
                    src={c.coverUrl}
                    alt={`${c.name} aesthetic`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-[0.7]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#180e16] via-transparent to-black/20" />
                  
                  {/* Category Pill on top right */}
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#ffd7ba] bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#e5989b]/30">
                    <CheckCircle2 className="w-3 h-3 text-[#e5989b]" /> EU Verified
                  </span>
                </div>

                {/* Profile Identity & Avatar Pic */}
                <div className="px-5 pt-0 pb-4 relative">
                  <div className="relative -mt-9 mb-3 inline-block">
                    <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#ffd7ba] via-[#e5989b] to-[#b5838d] shadow-lg">
                      <img
                        src={c.photoUrl}
                        alt={c.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#f7f5f3] group-hover:text-[#ffd7ba] transition-colors leading-tight">
                    {c.name}
                  </h3>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-xs text-[#e5989b] font-medium">@{c.handle}</p>
                    <p className="text-[11px] text-[#a798a0]">{c.location}</p>
                  </div>

                  <span className="inline-block mt-2 text-[10px] uppercase tracking-wider font-semibold text-[#ffd7ba] bg-[#e5989b]/10 px-2 py-0.5 rounded border border-[#e5989b]/20">
                    {c.category}
                  </span>

                  <p className="text-xs text-[#dcd6d9] mt-2.5 leading-relaxed font-light line-clamp-2">
                    {c.bio}
                  </p>

                  {/* Simulated interactive link taps */}
                  <div className="mt-4 space-y-1.5">
                    {c.links.map((link, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-[#e8dfe4] flex items-center justify-between group/link hover:bg-[#e5989b]/10 hover:border-[#e5989b]/30 transition-all cursor-pointer"
                      >
                        <span className="truncate">{link}</span>
                        <span className="text-[#e5989b] opacity-60 group-hover/link:opacity-100 transition-opacity">→</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats Footer with Action Button */}
              <div className="px-5 py-4 border-t border-[#e5989b]/15 bg-black/20 flex items-center justify-between text-[11px] text-[#ffd7ba] font-medium">
                <span className="truncate max-w-[140px]">{c.stats}</span>
                <a
                  href="/register"
                  className="px-3 py-1 rounded-full text-[10px] font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] hover:brightness-110 transition-all shadow-sm"
                >
                  View Page
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}