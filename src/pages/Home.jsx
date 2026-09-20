import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Palette, BarChart3, ShieldCheck, ArrowRight, Smartphone } from "lucide-react";

export default function Home() {
  const [demo, setDemo] = useState(null);

  useEffect(() => {
    base44.entities.BaddieProfile.filter({ username: "jasmine" })
      .then((r) => r[0] && setDemo(r[0]))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white overflow-x-hidden">
      {/* Nav */}
      <header className="relative z-20 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-lg">B</div>
          <span className="font-semibold tracking-tight text-lg">Baddie<span className="text-fuchsia-400">.Card</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/u/jasmine" className="text-sm text-white/70 hover:text-white transition">Demo</Link>
          <Link to="/dashboard">
            <Button size="sm" className="bg-white text-black hover:bg-white/90 rounded-full">Dashboard</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative px-6 pt-16 pb-24 max-w-6xl mx-auto text-center">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-fuchsia-600/30 rounded-full blur-[120px]" />
          <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-purple-600/20 rounded-full blur-[100px]" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/10 text-xs text-white/80 mb-8">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" /> One tap. One card. Your whole world.
        </div>

        <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-[1.05]">
          Your vibe,
          <br />
          <span className="bg-gradient-to-r from-fuchsia-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">in one tap.</span>
        </h1>
        <p className="mt-6 text-lg text-white/60 max-w-xl mx-auto">
          Baddie.Card is an NFC card that opens your personal profile — links, socials, booking, payments, music, and more. Change everything anytime, without reprogramming the card.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button size="lg" className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-400 hover:to-pink-400 text-white px-8 h-12 text-base font-semibold">
              Build your profile <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
          <Link to="/order">
            <Button size="lg" variant="outline" className="rounded-full bg-transparent border-white/20 text-white hover:bg-white/10 px-8 h-12 text-base">
              Order your card
            </Button>
          </Link>
          {demo && (
            <Link to={`/u/${demo.username}`}>
              <Button size="lg" variant="outline" className="rounded-full bg-transparent border-white/20 text-white hover:bg-white/10 px-8 h-12 text-base">
                See a live demo
              </Button>
            </Link>
          )}
        </div>

        {/* Phone mockup */}
        <div className="mt-20 flex justify-center">
          <div className="relative">
            <div className="w-[260px] h-[540px] rounded-[2.5rem] bg-gradient-to-b from-[#1a1a24] to-[#0d0d14] border border-white/10 p-3 shadow-2xl shadow-fuchsia-900/40">
              <div className="w-full h-full rounded-[2rem] bg-gradient-to-b from-fuchsia-600/20 via-purple-700/10 to-transparent overflow-hidden flex flex-col items-center pt-10 px-5">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-fuchsia-400 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10">J</div>
                <div className="mt-3 flex items-center gap-1">
                  <span className="font-bold">Jasmine</span>
                  <ShieldCheck className="w-4 h-4 text-fuchsia-400" />
                </div>
                <p className="text-xs text-white/50 mt-1 text-center">LA baddie • bookings open</p>
                <div className="w-full mt-5 space-y-2.5">
                  {["Instagram", "TikTok", "Cash App", "Book me", "Spotify"].map((l, i) => (
                    <div key={i} className="w-full py-2.5 rounded-xl bg-white/10 backdrop-blur text-sm font-medium border border-white/5">{l}</div>
                  ))}
                </div>
              </div>
            </div>
            <Smartphone className="absolute -bottom-4 -right-4 w-8 h-8 text-fuchsia-400/60" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { icon: Zap, title: "NFC tap to profile", desc: "Tap the card on any phone — your profile opens instantly. The chip points to your URL, not a fixed social." },
            { icon: Palette, title: "Fully you", desc: "Themes, colors, background, photo. Toggle any link on or off. Reorder, schedule, go private." },
            { icon: BarChart3, title: "See what works", desc: "Profile views, taps, scans, and most-clicked links — all in your dashboard." },
          ].map((f, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-fuchsia-500/40 transition">
              <f.icon className="w-6 h-6 text-fuchsia-400" />
              <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
              <p className="mt-2 text-sm text-white/50 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-white/30 text-sm border-t border-white/5">
        Baddie.Card — your vibe, in one tap.
      </footer>
    </div>
  );
}