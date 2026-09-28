import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, ShieldCheck, CreditCard, Heart } from "lucide-react";

export default function EuropeHero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-[#090608]">
      {/* Background ambient sunset glows */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#e5989b]/15 via-[#b5838d]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[420px] h-[420px] bg-gradient-to-tr from-[#d4a373]/15 via-[#6b2d5c]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Editorial Headline & Copy */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-gradient-to-r from-[#e5989b]/20 to-[#6b2d5c]/20 border border-[#e5989b]/35 text-[#ffd7ba]">
              <Sparkles className="w-3.5 h-3.5 text-[#ffd7ba]" />
              Riviera Rose Gold Edition • Europe Hub
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#f7f5f3] leading-[0.95]">
              The European <br />
              <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#e29578] bg-clip-text text-transparent">
                Creator Elite.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#cdc3c8] max-w-xl font-light leading-relaxed">
              From Mayfair cocktail bars to Cannes yacht decks and Milan Fashion Week. 
              Share your digital identity with a single tap, take Euro bookings, and unify your European brand in warm rose gold.
            </p>

            {/* Quick Action Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium text-[#ffd7ba] bg-[#1a0f16] border border-[#e5989b]/25">
                <CreditCard className="w-3.5 h-3.5 text-[#e5989b]" /> Multi-Currency (€ / £ / $)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium text-[#ffd7ba] bg-[#1a0f16] border border-[#e5989b]/25">
                <ShieldCheck className="w-3.5 h-3.5 text-[#e5989b]" /> EU Privacy & Age-Gate Ready
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium text-[#ffd7ba] bg-[#1a0f16] border border-[#e5989b]/25">
                <Heart className="w-3.5 h-3.5 text-[#e5989b]" /> 48h Express EU Delivery
              </span>
            </div>

            {/* CTAs */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm font-bold tracking-wide text-[#140a10] bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] hover:brightness-110 shadow-[0_10px_30px_rgba(229,152,155,0.4)] transition-all"
              >
                Claim Your European Handle <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#cards"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full text-sm font-semibold text-[#f7f5f3] bg-[#170e14] border border-[#e5989b]/40 hover:border-[#e5989b] hover:bg-[#20131c] transition-all"
              >
                View Rose Gold Cards (€)
              </a>
            </div>

            {/* Creator counter */}
            <div className="pt-4 flex items-center gap-6 border-t border-[#e5989b]/15">
              <div>
                <p className="font-serif text-2xl font-bold text-[#f7f5f3]">4,800+</p>
                <p className="text-[11px] uppercase tracking-wider text-[#a798a0]">Active EU Creators</p>
              </div>
              <div className="h-8 w-px bg-[#e5989b]/20" />
              <div>
                <p className="font-serif text-2xl font-bold text-[#e5989b]">12</p>
                <p className="text-[11px] uppercase tracking-wider text-[#a798a0]">Fashion Capitals</p>
              </div>
              <div className="h-8 w-px bg-[#e5989b]/20" />
              <div>
                <p className="font-serif text-2xl font-bold text-[#ffd7ba]">€2.4M+</p>
                <p className="text-[11px] uppercase tracking-wider text-[#a798a0]">Bookings Generated</p>
              </div>
            </div>
          </div>

          {/* Right Column: High Fashion Phone Mockup & Rose Gold Card */}
          <div className="lg:col-span-5 relative flex justify-center items-center">
            {/* Soft backdrop halo */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#e5989b]/20 via-[#d4a373]/15 to-transparent rounded-full filter blur-2xl transform scale-90" />

            {/* Sultry Background Editorial Muse Card */}
            <div className="hidden sm:block absolute -left-8 top-8 w-44 h-64 rounded-3xl overflow-hidden border border-[#e5989b]/40 shadow-[0_20px_45px_rgba(0,0,0,0.85)] -rotate-6 brightness-90 hover:brightness-100 hover:rotate-0 transition-all duration-500 z-0 group">
              <img
                src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80"
                alt="Riviera Baddie Muse"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140a12] via-transparent to-black/20" />
              <div className="absolute bottom-3 left-3 right-3 text-left">
                <span className="text-[8px] uppercase tracking-widest font-bold text-[#ffd7ba] bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-full border border-[#e5989b]/30">
                  Riviera Siren
                </span>
                <p className="font-serif text-xs font-bold text-white mt-1">Elena Cruz</p>
                <p className="text-[10px] text-[#e5989b]">Ibiza & Cannes Resident</p>
              </div>
            </div>

            {/* Smartphone Live Preview */}
            <div className="relative z-10 w-[280px] sm:w-[310px] rounded-[44px] p-3 bg-gradient-to-b from-[#2a1722] via-[#140b12] to-[#0c070b] border-2 border-[#e5989b]/40 shadow-[0_25px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(229,152,155,0.25)]">
              {/* Speaker pill */}
              <div className="w-16 h-4 bg-[#0a0508] rounded-full mx-auto mb-3 border border-[#e5989b]/20" />

              {/* Screen container */}
              <div className="rounded-[34px] overflow-hidden bg-gradient-to-b from-[#1c0f18] to-[#0e070c] p-4 text-center border border-[#e5989b]/15 relative">
                {/* Profile Cover Banner */}
                <div className="h-24 -mx-4 -mt-4 relative overflow-hidden flex items-end justify-center">
                  <img
                    src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80"
                    alt="Paris Fashion Week Editorial"
                    className="absolute inset-0 w-full h-full object-cover brightness-[0.75]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c0f18] via-transparent to-black/30" />
                  <span className="relative z-10 text-[9px] font-bold tracking-widest text-[#140a10] bg-gradient-to-r from-[#ffd7ba] to-[#e5989b] px-2.5 py-0.5 rounded-full mb-1 shadow-sm">
                    PARIS • FASHION WEEK
                  </span>
                </div>

                {/* Avatar with Rose Gold halo */}
                <div className="relative -mt-9 mx-auto w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#ffd7ba] via-[#e5989b] to-[#b5838d] shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                    alt="Camille Laurent"
                    className="w-full h-full rounded-full object-cover"
                  />
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-[#e5989b] rounded-full border-2 border-[#140b12] flex items-center justify-center text-[8px] text-black font-bold">
                    ✓
                  </div>
                </div>

                <div className="mt-2">
                  <h3 className="font-serif text-base font-bold text-[#f7f5f3]">Camille Laurent</h3>
                  <p className="text-[11px] text-[#e5989b] font-medium tracking-wide">@camilleinparis 🇫🇷</p>
                  <p className="text-[10px] text-[#bdaeb7] mt-1 line-clamp-2">
                    Haute Couture & Editorial Model • Paris & Côte d'Azur
                  </p>
                </div>

                {/* Profile Links */}
                <div className="mt-4 space-y-2 text-left">
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-[#ffd7ba]/15 to-[#e5989b]/10 border border-[#e5989b]/30 flex items-center justify-between text-xs text-[#f7f5f3] font-medium">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#e5989b] animate-pulse" />
                      Book Fashion Week Appointments
                    </span>
                    <span className="text-[10px] text-[#ffd7ba] font-bold">€ EUR</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs text-[#d8cbd2]">
                    <span>Editorial Portfolio 2026</span>
                    <span className="text-[10px] opacity-60">↗</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs text-[#d8cbd2]">
                    <span>VIP Concierge WhatsApp</span>
                    <span className="text-[10px] opacity-60">🔒</span>
                  </div>
                </div>

                {/* Live Tap prompt */}
                <div className="mt-4 pt-3 border-t border-[#e5989b]/15 flex items-center justify-center gap-1.5 text-[10px] text-[#e5989b] font-semibold tracking-wider uppercase">
                  <Sparkles className="w-3 h-3" /> Tap with NFC Card
                </div>
              </div>
            </div>

            {/* Overlapping Rose Gold Physical Card Floating Badge */}
            <div className="absolute -bottom-6 -right-2 sm:-right-6 w-52 p-3.5 rounded-2xl bg-gradient-to-br from-[#2a1724]/95 via-[#180e15]/95 to-[#0f080d]/95 border border-[#e5989b]/50 shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold tracking-widest text-[#ffd7ba] uppercase">NFC Rose Gold</span>
                <span className="text-[9px] font-mono text-[#e5989b]">48h EU Ship</span>
              </div>
              <p className="font-serif text-sm font-bold text-[#f7f5f3] mt-1.5">Monaco & Riviera Pass</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#cdc3c8]">
                <span>Tap any phone</span>
                <span className="font-bold text-[#ffd7ba]">€49</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}