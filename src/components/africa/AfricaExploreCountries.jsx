import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { launchCountries } from "@/components/africa/countryData";

export default function AfricaExploreCountries() {
  return (
    <section id="explore" className="py-14 sm:py-20 bg-[#fdfcfd] text-[#1a1318]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl text-left">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#140b12]">
              Explore <span className="font-serif italic text-[#ff27ad]">Africa</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#61545e] leading-relaxed">
              Start in South Africa, Nigeria, Ghana, Kenya, Tanzania and Uganda. Explore a country, create your profile and connect across Africa.
            </p>
          </div>

          <div className="shrink-0">
            <Link
            to="/africa#regions"
              className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] shadow-[0_4px_16px_rgba(255,39,173,0.35)] transition-all"
            >
              View All Countries <ArrowRight className="w-4 h-4 ml-0.5" />
            </Link>
          </div>
        </div>

        {/* Country Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
          {launchCountries.map((item) => (
            <Link
              key={item.slug}
              to={`/${item.slug}`}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-black/5 block"
            >
              {/* Creator Photo */}
              <Image
                src={item.image}
                alt={`Editorial portrait for ${item.name} on BaddieLink Africa`}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />

              {/* Gradient Scrim for readable label */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Bottom Country Pill Badge */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white border border-white/10 text-xs font-bold tracking-wide">
                  <span className="text-sm">{item.flag}</span>
                  <span className="text-[11px] sm:text-xs">{item.name}</span>
                </div>
              </div>

              {/* Hover effect highlight */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#ff27ad] rounded-2xl transition-colors pointer-events-none" />
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}