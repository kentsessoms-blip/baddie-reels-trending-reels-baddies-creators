import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Users, Gem, Plane, ShoppingBag, Calendar, Heart, Play, Crown, X } from "lucide-react";

export default function AfricaHero() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const heroFeatures = [
    { label: "Top African Creators", icon: Users },
    { label: "Exclusive Content", icon: Gem },
    { label: "Travel & Explore", icon: Plane },
    { label: "Shop Favorites", icon: ShoppingBag },
    { label: "Events & Meetups", icon: Calendar },
    { label: "Connect Worldwide", icon: Heart },
  ];

  return (
    <section className="relative overflow-hidden bg-[#070508] text-white">
      {/* Background Editorial Visual on Right */}
      <div className="absolute top-0 right-0 w-full lg:w-[58%] h-full pointer-events-none select-none overflow-hidden z-0">
        <img
          src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/6910b8dc2_generated_image.png"
          alt="African creators together at golden hour for BaddieLink Africa"
          fetchPriority="high"
          className="w-full h-full object-cover object-top lg:object-center brightness-[0.88] lg:brightness-100"
        />
        {/* Soft vignette & gradient overlay to blend into dark hero left side */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070508] via-transparent to-transparent lg:hidden" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#070508] via-[#070508]/75 to-transparent w-2/5" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070508]/40 via-transparent to-[#070508]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-10 sm:pt-16 pb-28 md:pb-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[480px]">
          
          {/* Left Column: Headline and Content */}
          <div className="lg:col-span-7 max-w-xl text-left space-y-5">
            
            {/* Welcome to + Crown */}
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#d6ccd4] font-bold">
              <span>WELCOME TO</span>
              <Crown className="w-4 h-4 text-[#ff27ad] fill-[#ff27ad]" />
            </div>

            {/* Main Brand Title */}
            <div>
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white leading-none">
                Baddie<span className="font-serif italic text-[#ff27ad] ml-1">Link</span>
                <span className="block text-xs sm:text-sm font-bold tracking-[0.45em] text-[#e0d6dc] uppercase mt-2">Africa Edition 🌍</span>
                <span className="block text-xl sm:text-2xl font-serif italic tracking-normal text-[#ff80cc] mt-3">Baddie.Africa</span>
              </h1>
            </div>

            {/* Tagline */}
            <p className="font-serif text-xl sm:text-2xl md:text-[26px] text-white tracking-wide font-normal pt-1">
              Share. Connect. Follow. Level up.
            </p>

            {/* Paragraph description */}
            <p className="text-sm sm:text-base text-[#cfc7cd] font-light leading-relaxed max-w-lg">
              Africa, it's your turn. Discover amazing creators, fashion, travel, events, shopping and more from across Africa — launching in Nigeria, Ghana, Kenya and South Africa. Tap, connect and be part of a global community.
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] hover:scale-[1.02] shadow-[0_4px_24px_rgba(255,39,173,0.5)] transition-all"
              >
                Join BaddieLink Africa <span className="text-base">→</span>
              </Link>
              <span className="text-sm font-semibold text-[#e0d6dc]">baddie.africa</span>

              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-black/60 hover:bg-black/80 border border-white/25 hover:border-white/50 backdrop-blur-md transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Watch Video
              </button>
            </div>

          </div>

          {/* Right Column: Space for Editorial Model with Script Tag */}
          <div className="lg:col-span-5 relative h-72 sm:h-96 lg:h-[480px] flex items-end justify-end pointer-events-none">
            {/* Script badge bottom right */}
            <div className="relative pointer-events-auto p-4 sm:p-6 text-right select-none">
              <p className="font-serif italic text-2xl sm:text-3xl text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] leading-tight -rotate-3">
                Africa <br />
                Connects <br />
                <span className="text-[#ff80cc]">Beautiful People</span>
                <Heart className="w-5 h-5 text-[#ff27ad] fill-[#ff27ad] inline-block ml-2 -mt-1 animate-pulse" />
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Hero Bottom Feature Strip (6 Items) */}
      <div className="border-t border-white/10 bg-[#0d0910]/90 backdrop-blur-md relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            {heroFeatures.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center justify-center gap-2 group cursor-default"
                >
                  <div className="w-9 h-9 rounded-full bg-[#ff27ad]/10 border border-[#ff27ad]/30 flex items-center justify-center group-hover:scale-110 group-hover:bg-[#ff27ad]/20 transition-all">
                    <IconComp className="w-4 h-4 text-[#ff27ad]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#e8e0e6] tracking-wide">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="relative w-full max-w-2xl bg-[#140c15] border border-[#ff27ad]/40 rounded-2xl overflow-hidden p-6 text-center">
            <button
              onClick={() => setVideoModalOpen(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white p-1 rounded-full bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-serif font-bold text-white mb-2">
              BaddieLink Africa Experience
            </h3>
            <p className="text-xs text-[#ccc] mb-4">
              Watch how Africa's top creators and muses connect seamlessly.
            </p>
            <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center border border-white/10 relative">
              <img
                src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/6910b8dc2_generated_image.png"
                alt="Africa Preview"
                className="w-full h-full object-cover brightness-50"
              />
              <div className="absolute flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-full bg-[#ff27ad] flex items-center justify-center shadow-lg">
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                </div>
                <span className="text-xs font-bold text-white tracking-widest uppercase">
                  Africa Edition Baddie Reels
                </span>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Link
                to="/register"
                onClick={() => setVideoModalOpen(false)}
                className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba]"
              >
                Join BaddieLink Africa Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}