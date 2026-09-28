import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

export const SOUTH_AMERICA_COUNTRIES = [
  {
    country: "Brazil",
    flag: "🇧🇷",
    creator: "Carolina Silva",
    city: "São Paulo",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    tag: "São Paulo Fashion"
  },
  {
    country: "Colombia",
    flag: "🇨🇴",
    creator: "Valentina Gómez",
    city: "Bogotá",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
    tag: "Bogotá Glamour"
  },
  {
    country: "Argentina",
    flag: "🇦🇷",
    creator: "Sofía Martínez",
    city: "Buenos Aires",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
    tag: "Buenos Aires Style"
  },
  {
    country: "Chile",
    flag: "🇨🇱",
    creator: "Daniela Rojas",
    city: "Santiago",
    image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=600&q=80",
    tag: "Santiago Nights"
  },
  {
    country: "Peru",
    flag: "🇵🇪",
    creator: "Lucía Fernández",
    city: "Lima",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
    tag: "Lima Lifestyle"
  },
  {
    country: "Uruguay",
    flag: "🇺🇾",
    creator: "Camila Pereira",
    city: "Montevideo",
    image: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80",
    tag: "Montevideo Vibes"
  }
];

export default function SouthAmericaExploreCountries() {
  return (
    <section id="explore" className="py-14 sm:py-20 bg-[#fdfcfd] text-[#1a1318]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl text-left">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#140b12]">
              Explore <span className="font-serif italic text-[#ff27ad]">South America</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#61545e] leading-relaxed">
              Meet creators from every corner of South America. Tap their profiles, discover new content, follow your favorites, and explore amazing destinations.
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
          {SOUTH_AMERICA_COUNTRIES.map((item) => (
            <Link
              key={item.country}
              to="/register"
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-black/5 block"
            >
              <Image
                src={item.image}
                alt={`Creator portrait representing ${item.city}, ${item.country} on BaddieLink South America`}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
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