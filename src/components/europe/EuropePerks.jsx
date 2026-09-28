import React from "react";
import { Euro, Shield, Zap, Globe2, Sparkles, MessageCircle, CreditCard, Lock } from "lucide-react";

const PERKS = [
  {
    icon: Euro,
    title: "Native Euro & Multi-Currency",
    desc: "Receive fan tips, ticket sales, and brand campaign retainers in EUR (€), GBP (£), and USD ($) without high foreign exchange fees."
  },
  {
    icon: Shield,
    title: "GDPR Compliant & 18+ Verified",
    desc: "Compliant with strict European data regulations. Includes optional age-gate attestation for adult creators, nightlife hosts, and VIP clubs."
  },
  {
    icon: Zap,
    title: "Instant QR & Contact Sharing",
    desc: "At fashion shows, yacht parties, or club hostings: let fans, photographers, and collaborators scan your instant QR code directly into their phone."
  },
  {
    icon: MessageCircle,
    title: "WhatsApp & Telegram VIP",
    desc: "Integrate direct high-value European concierge links. Gate private channels behind subscriber-only passwords or VIP access."
  },
  {
    icon: Globe2,
    title: "European Ultra-Fast Edge CDN",
    desc: "Lightning-fast profile loading across all 27 EU nations and the UK with edge caching in Frankfurt, London, Paris, and Milan."
  },
  {
    icon: Lock,
    title: "Password-Protected Media",
    desc: "Lock exclusive behind-the-scenes portfolios, rate cards, and lookbooks behind custom passwords for vetted brand managers."
  }
];

export default function EuropePerks() {
  return (
    <section id="perks" className="py-24 bg-[#070406] border-y border-[#e5989b]/15 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#e5989b]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#ffd7ba] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#e5989b]" /> Crafted for European Realities
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#f7f5f3] mt-2">
            Engineered for <br />
            <span className="italic bg-gradient-to-r from-[#ffd7ba] via-[#e5989b] to-[#b5838d] bg-clip-text text-transparent">
              Europe's Luxury Standard.
            </span>
          </h2>
          <p className="text-sm text-[#bdaeb7] mt-3">
            Every feature is calibrated for how high-profile European models, artists, and lifestyle creators monetize and connect.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PERKS.map((perk, i) => {
            const Icon = perk.icon;
            return (
              <div
                key={i}
                className="p-7 rounded-3xl bg-gradient-to-b from-[#140b12] to-[#0b0509] border border-[#e5989b]/25 hover:border-[#e5989b]/60 transition-all hover:shadow-[0_10px_30px_rgba(229,152,155,0.15)] group"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ffd7ba]/20 via-[#e5989b]/20 to-transparent border border-[#e5989b]/35 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-[#ffd7ba]" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#f7f5f3] mb-2 group-hover:text-[#ffd7ba] transition-colors">
                  {perk.title}
                </h3>
                <p className="text-sm text-[#bdaeb7] leading-relaxed font-light">
                  {perk.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}