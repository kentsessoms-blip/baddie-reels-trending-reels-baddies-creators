import React from "react";
import { Link, PenLine, Share2, Zap } from "lucide-react";

const STEPS = [
  { Icon: PenLine, title: "Create your link", body: "Pick your username, add your photo, bio, and socials. Your BaddieLink is live in minutes." },
  { Icon: Share2, title: "Share it everywhere", body: "Put it in your bio, QR code, or NFC card. One tap or scan opens your whole world." },
  { Icon: Zap, title: "Connect instantly", body: "Visitors find all your links in one place. Your AI assistant answers for you when you can't." },
];

export default function HomeHowItWorks() {
  return (
    <section className="px-6 py-20 bg-[#08080a] border-t border-white/8" id="how-it-works">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-bold uppercase tracking-[.22em] text-[#c990a6]">How it works</p>
        <h2 className="mt-3 text-center font-heading text-3xl font-bold text-white sm:text-4xl">Live in three steps</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {STEPS.map(({ Icon, title, body }, i) => (
            <div key={title} className="text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-300">
                <Icon className="h-6 w-6" />
              </div>
              <p className="mt-4 text-xs font-bold text-[#c990a6]">Step {i + 1}</p>
              <h3 className="mt-1 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-fuchsia-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-400">Start Free</Link>
        </div>
      </div>
    </section>
  );
}