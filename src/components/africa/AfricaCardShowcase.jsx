import React from "react";
import { Link } from "react-router-dom";
import { Crown, ArrowRight, Radio, QrCode, Smartphone } from "lucide-react";
import AfricaPhonePreview from "@/components/africa/AfricaPhonePreview";

export default function AfricaCardShowcase() {
  return (
    <section id="card-showcase" className="py-16 sm:py-24 bg-[#0a070e] text-white relative overflow-hidden">
      {/* Background radial warmth */}
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-[#ff27ad]/10 via-[#791450]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Headline and Value Proposition */}
          <div className="lg:col-span-5 text-left space-y-4">
            
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#d6ccd4] font-bold">
              <span>INTRODUCING THE</span>
              <Crown className="w-4 h-4 text-[#ff27ad] fill-[#ff27ad]" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-none text-white">
              Baddie<span className="font-serif italic text-[#ff27ad]">Link</span>
              <span className="block text-xl sm:text-2xl md:text-3xl font-bold tracking-[0.25em] text-white mt-1">
                AFRICA CARD
              </span>
            </h2>

            <p className="font-serif text-xl sm:text-2xl text-[#f5eef4] font-normal pt-1">
              One Card. Endless Connections.
            </p>

            <p className="text-sm sm:text-base text-[#cfc7cd] font-light leading-relaxed max-w-md">
              Get your custom NFC card with QR code and share your BaddieLink profile instantly. Perfect for creators, models, influencers and businesses across Africa.
            </p>

            {/* CTA Buttons */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              <Link
                to="/order"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#ff27ad] hover:bg-[#ff42ba] hover:scale-[1.02] shadow-[0_4px_22px_rgba(255,39,173,0.45)] transition-all"
              >
                Order Your Card <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/20 transition-all"
              >
                Learn More
              </Link>
            </div>

          </div>

          {/* Right Column: Physical NFC Card + Smartphone Preview */}
          <div className="lg:col-span-7 flex flex-col items-center">
            
            {/* Visual Container */}
            <div className="relative w-full max-w-2xl flex flex-col xl:flex-row items-center justify-center gap-6 xl:gap-4 py-6">
              
              {/* NFC Card Mockup (horizontal tilted) */}
              <div className="relative w-[280px] sm:w-[320px] aspect-[1.58/1] rounded-2xl p-1 bg-gradient-to-br from-[#ff27ad] via-[#ff6ac6] to-[#b80072] shadow-[0_20px_50px_rgba(255,39,173,0.35),0_10px_25px_rgba(0,0,0,0.8)] transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                <div className="w-full h-full rounded-[14px] bg-[#100a12] p-4 flex flex-col justify-between border border-white/10 relative overflow-hidden">
                  
                  {/* Card Background Glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff27ad]/10 rounded-full blur-2xl pointer-events-none" />

                  {/* Card Top: Logo and QR */}
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <div className="flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-[#ff27ad] fill-[#ff27ad]" />
                        <span className="font-serif text-sm font-extrabold text-white">
                          Baddie<span className="italic text-[#ff27ad]">Link</span>
                        </span>
                      </div>
                      <p className="text-[7px] font-bold tracking-[0.25em] text-[#e0d6dc] mt-0.5 ml-4">
                        AFRICA
                      </p>
                    </div>

                    {/* QR Code */}
                    <div className="w-14 h-14 bg-white rounded-lg p-1 shadow-md border border-white/20 flex items-center justify-center">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://baddielink.me/amara"
                        alt="Amara QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>

                  {/* Card Bottom: Contactless symbol & Tagline */}
                  <div className="relative z-10 flex items-end justify-between pt-2">
                    <div className="flex items-center gap-1 text-[10px] text-white font-bold tracking-wider">
                      <span>NFC</span>
                      <Radio className="w-3.5 h-3.5 text-[#ff27ad]" />
                    </div>
                    <span className="text-[7px] font-semibold tracking-widest text-[#cfc7cd] uppercase">
                      TAP · SCAN · CONNECT ♡
                    </span>
                  </div>

                </div>
              </div>

              {/* Smartphone Mockup */}
              <AfricaPhonePreview />

            </div>

            {/* 3 Bottom Feature Icons */}
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 pt-4 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-black/80 border border-white/15 flex items-center justify-center shadow-lg">
                  <Radio className="w-4 h-4 text-[#ff27ad]" />
                </div>
                <p className="text-[11px] font-bold text-white">NFC</p>
                <p className="text-[9px] text-[#aaa]">Tap to Connect</p>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-black/80 border border-white/15 flex items-center justify-center shadow-lg">
                  <QrCode className="w-4 h-4 text-[#ff27ad]" />
                </div>
                <p className="text-[11px] font-bold text-white">QR Code</p>
                <p className="text-[9px] text-[#aaa]">Scan to Open</p>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-black/80 border border-white/15 flex items-center justify-center shadow-lg">
                  <Smartphone className="w-4 h-4 text-[#ff27ad]" />
                </div>
                <p className="text-[11px] font-bold text-white">Instant Access</p>
                <p className="text-[9px] text-[#aaa]">To Your Profile</p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}