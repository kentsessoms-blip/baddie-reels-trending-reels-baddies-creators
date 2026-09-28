import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

export const ASIA_COUNTRIES = [
  {
    country: "Philippines",
    flag: "🇵🇭",
    creator: "Maria Santos",
    city: "Manila",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a0a56799d_generated_image.png",
    tag: "Manila Creator Scene"
  },
  {
    country: "Indonesia",
    flag: "🇮🇩",
    creator: "Putri Ayu",
    city: "Jakarta & Bali",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/64ee10c22_generated_image.png",
    tag: "Bali Lifestyle"
  },
  {
    country: "Japan",
    flag: "🇯🇵",
    creator: "Aiko Tanaka",
    city: "Tokyo",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/36fb72a75_generated_image.png",
    tag: "Tokyo Street Style"
  },
  {
    country: "South Korea",
    flag: "🇰🇷",
    creator: "Min-ji Kim",
    city: "Seoul",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/eef97875d_generated_image.png",
    tag: "Seoul K-Beauty"
  },
  {
    country: "Thailand",
    flag: "🇹🇭",
    creator: "Nicha Wong",
    city: "Bangkok",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6ef58528a_generated_image.png",
    tag: "Bangkok Glamour"
  },
  {
    country: "Vietnam",
    flag: "🇻🇳",
    creator: "Linh Nguyen",
    city: "Ho Chi Minh City",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/78e2a2291_generated_image.png",
    tag: "Saigon Nights"
  }
];

export default function AsiaExploreCountries() {
  return (
    <section id="explore" className="py-14 sm:py-20 bg-[#fdfcfd] text-[#1a1318]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl text-left">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#140b12]">
              Explore <span className="font-serif italic text-[#ff27ad]">Asia</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#61545e] leading-relaxed">
              Meet creators from every corner of Asia. Tap their profiles, discover new content, follow your favorites, and explore amazing destinations.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] shadow-[0_4px_16px_rgba(255,39,173,0.35)] transition-all"
            >
              View All Countries <ArrowRight className="w-4 h-4 ml-0.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
          {ASIA_COUNTRIES.map((item) => (
            <Link
              key={item.country}
              to="/register"
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-black/5 block"
            >
              <Image
                src={item.image}
                alt={`Creator portrait representing ${item.city}, ${item.country} on BaddieLink Asia`}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white border border-white/10 text-xs font-bold tracking-wide">
                  <span className="text-sm">{item.flag}</span>
                  <span className="text-[11px] sm:text-xs">{item.country}</span>
                </div>
              </div>

              <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#ff27ad] rounded-2xl transition-colors pointer-events-none" />
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}