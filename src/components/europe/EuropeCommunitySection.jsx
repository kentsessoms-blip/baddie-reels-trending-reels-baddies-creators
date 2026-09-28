import React from "react";
import { Link } from "react-router-dom";
import { Users, Gem, Plane, ShoppingBag, Calendar, ArrowRight } from "lucide-react";

export default function EuropeCommunitySection() {
  const communityPillars = [
    {
      title: "Connect with Top Creators",
      icon: Users,
    },
    {
      title: "Discover Exclusive Content",
      icon: Gem,
    },
    {
      title: "Travel & Lifestyle Inspiration",
      icon: Plane,
    },
    {
      title: "Shop Creator Picks",
      icon: ShoppingBag,
    },
    {
      title: "Attend Events Across Europe",
      icon: Calendar,
    },
  ];

  return (
    <section id="community" className="py-16 sm:py-24 bg-[#09060c] text-white border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Editorial Photo of Woman in European Square */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
              <img
                src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/2571e60b5_generated_image.png"
                alt="European fashion creator in a historic city square"
                loading="lazy"
                className="w-full h-[360px] sm:h-[440px] lg:h-[480px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>

          {/* Center Column: About Us Headline & Story */}
          <div className="lg:col-span-5 text-left space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] font-extrabold text-[#ff27ad]">
              ABOUT US
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
              A Global Creator <br className="hidden sm:block" />
              Community in <span className="font-serif italic text-[#ff27ad]">Europe</span>
            </h2>

            <p className="text-sm sm:text-base text-[#d1c7cf] font-light leading-relaxed pt-1">
              BaddieLink Europe is more than a link — it's a community. We connect creators, models, influencers, businesses and fans across Europe. Share your links, showcase your content, grow your brand, explore new opportunities, and be part of exclusive events and experiences.
            </p>

            <div className="pt-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] hover:scale-[1.02] shadow-[0_4px_20px_rgba(255,39,173,0.4)] transition-all"
              >
                Join the Community <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: 5 Highlight Features with Pink Icons */}
          <div className="lg:col-span-3 space-y-3.5 pt-4 lg:pt-0">
            {communityPillars.map((pillar) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-[#ff27ad]/30 hover:bg-white/[0.05] transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-[#ff27ad]/10 border border-[#ff27ad]/30 flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5 text-[#ff27ad]" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-[#ebe4ea]">
                    {pillar.title}
                  </span>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}