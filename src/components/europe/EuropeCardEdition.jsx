import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Check, Truck, ShieldCheck, ArrowRight } from "lucide-react";

export default function EuropeCardEdition() {
  return (
    <section id="cards" className="py-24 bg-[#090608] relative">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Card Presentation Left */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#ffd7ba]/30 via-[#e5989b]/30 to-[#b5838d]/20 rounded-3xl blur-2xl transform rotate-2" />

              {/* Physical Card Simulation (Riviera Rose Gold Brushed Metal) */}
              <div className="relative aspect-[1.586/1] w-full rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#2f1826] via-[#1c0d16] to-[#0c0509] border-2 border-[#ffd7ba]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_0_20px_rgba(229,152,155,0.2)] flex flex-col justify-between overflow-hidden">
                {/* Metallic diagonal highlight */}
                <div className="absolute -right-16 -top-16 w-60 h-60 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-full blur-xl pointer-events-none" />

                {/* Card Top Row */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#ffd7ba]">
                      BaddieLink
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-[#e5989b] font-semibold border border-[#e5989b]/40 px-2 py-0.5 rounded-full">
                      Riviera Pass
                    </span>
                  </div>
                  {/* NFC Contactless Glyph */}
                  <div className="w-8 h-8 rounded-full border border-[#ffd7ba]/40 flex items-center justify-center text-[#ffd7ba]">
                    <span className="text-base font-bold">)))</span>
                  </div>
                </div>

                {/* Card Middle: Microchip & Crown */}
                <div className="relative z-10 my-4 flex items-center justify-between">
                  {/* Gold SIM / NFC chip icon */}
                  <div className="w-12 h-9 rounded-md bg-gradient-to-br from-[#ffd7ba] via-[#d4a373] to-[#b5838d] border border-amber-300/40 p-1 flex flex-col justify-around shadow-inner">
                    <div className="h-0.5 w-full bg-black/20" />
                    <div className="h-0.5 w-full bg-black/20" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest text-[#ffd7ba]/70">Edition</p>
                    <p className="font-serif text-xs font-semibold text-[#f7f5f3]">Euro Black & Rose Gold</p>
                  </div>
                </div>

                {/* Card Bottom: Member Name & Code */}
                <div className="relative z-10 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#e5989b]">Creator Signature</p>
                    <p className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#f7f5f3]">
                      YOUR NAME HERE
                    </p>
                  </div>
                  <p className="font-mono text-xs text-[#ffd7ba] tracking-wider">
                    EU • 2026
                  </p>
                </div>
              </div>

              {/* Floating specs badge */}
              <div className="mt-4 flex items-center justify-between text-xs text-[#bdaeb7] px-2">
                <span>✦ Brushed Matte Rose Titanium</span>
                <span>✦ Dynamic URL Redirect</span>
                <span>✦ Unlimited Taps</span>
              </div>

              {/* Verified creators using the card */}
              <div className="mt-6 p-3 rounded-2xl bg-[#140a12]/80 border border-[#e5989b]/25 flex items-center gap-3">
                <div className="flex -space-x-2.5 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                    alt="Camille"
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-[#e5989b]"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80"
                    alt="Sofia"
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-[#ffd7ba]"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=120&q=80"
                    alt="Elena"
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-[#b5838d]"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1571513722275-4b41940f54b8?auto=format&fit=crop&w=120&q=80"
                    alt="Zara"
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-[#e29578]"
                  />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-semibold text-[#f7f5f3]">
                    Preferred by 4,800+ European creators
                  </p>
                  <p className="text-[10px] text-[#bdaeb7]">
                    Paris Fashion Week • Cannes Galas • Milan Ateliers
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Offer details */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <span className="text-xs uppercase tracking-widest font-semibold text-[#ffd7ba] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#e5989b]" /> Physical European Hardware
            </span>

            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3]">
              The Riviera Rose Gold <br />
              <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
                NFC Metal Pass.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#cdc3c8] font-light leading-relaxed">
              Crafted from weighted matte stainless steel with rose gold ion plating. 
              Leave paper business cards in the past. Hand your card over at events, dinner tables, and shoot sets—they tap once and your profile opens instantly without any app download.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-[#f7f5f3]">
                <div className="w-5 h-5 rounded-full bg-[#e5989b]/20 flex items-center justify-center text-[#e5989b]">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Works with 99.8% of modern iPhones & Androids</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#f7f5f3]">
                <div className="w-5 h-5 rounded-full bg-[#e5989b]/20 flex items-center justify-center text-[#e5989b]">
                  <Truck className="w-3.5 h-3.5" />
                </div>
                <span>Express courier delivery within 48-72h across EU and UK</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#f7f5f3]">
                <div className="w-5 h-5 rounded-full bg-[#e5989b]/20 flex items-center justify-center text-[#e5989b]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <span>Lifetime replacement warranty & remote card wipe if misplaced</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#1b0d18] to-[#120811] border border-[#e5989b]/35 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#ffd7ba] font-semibold">Special EU Launch Price</p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-serif text-3xl font-bold text-[#f7f5f3]">€49</span>
                  <span className="text-xs text-[#a798a0] line-through">€89</span>
                  <span className="text-[10px] text-[#e5989b] font-bold uppercase">Includes Free EU Shipping</span>
                </div>
              </div>

              <Link
                to="/order"
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-xs font-bold text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 shadow-[0_4px_16px_rgba(229,152,155,0.4)] transition-all"
              >
                Order Card (€) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}