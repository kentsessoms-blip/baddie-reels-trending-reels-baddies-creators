import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Palette, BarChart3, Nfc, Video, MessageSquare } from "lucide-react";

// Feature previews using only actual available capabilities. Unreleased
// features (Shorts, voice) are honestly labeled "Coming soon".
const FEATURES = [
  { Icon: Sparkles, title: "Personal AI assistant", body: "Jasmine answers visitor questions from what you approve, and routes them to your links.", to: "/jasmine", badge: "Premium", available: true },
  { Icon: Palette, title: "Custom themes", body: "Make your profile yours with curated presets and custom colors.", to: "/dashboard", badge: "Premium", available: true },
  { Icon: BarChart3, title: "Analytics", body: "See your profile views, link clicks, and top performing links.", to: "/dashboard", badge: null, available: true },
  { Icon: MessageSquare, title: "AI text chat", body: "Text-based AI guidance for your bio, captions, and profile setup.", to: "/jasmine", badge: "Premium", available: true },
  { Icon: Video, title: "Baddie Shorts", body: "Vertical video to showcase your look and connect with your audience.", to: "/shorts", badge: "Coming soon", available: false },
  { Icon: Nfc, title: "NFC tap sharing", body: "Optional physical cards, stickers, and keychains that open your profile on tap.", to: "/#tap-offer", badge: "Optional", available: true },
];

export default function HomeFeaturePreview() {
  return (
    <section className="px-6 py-20 bg-[#050505] border-t border-white/8" id="features">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-bold uppercase tracking-[.22em] text-[#c990a6]">What you get</p>
        <h2 className="mt-3 text-center font-heading text-3xl font-bold text-white sm:text-4xl">Everything in one link</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, body, to, badge, available }) => {
            const Wrapper = available ? Link : "div";
            return (
              <Wrapper key={title} to={available ? to : undefined} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-fuchsia-500/30 hover:bg-white/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">
                <div className="flex items-center justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  {badge && (
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${badge === "Coming soon" ? "bg-white/8 text-white/50" : badge === "Premium" ? "bg-fuchsia-500/15 text-fuchsia-300" : "bg-white/8 text-white/60"}`}>{badge}</span>
                  )}
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/55">{body}</p>
              </Wrapper>
            );
          })}
        </div>
      </div>
    </section>
  );
}