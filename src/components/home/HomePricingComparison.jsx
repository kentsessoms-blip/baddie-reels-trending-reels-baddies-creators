import React from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";

// Truthful Free vs Premium comparison. Free is permanent with 5 active links
// and no AI. Premium is $10/month. Voice is "Coming soon" — never sold as live.
// 14-day trial rules are preserved; trial AI is not advertised (entitlement
// undecided). No fabricated statistics.
const FREE = ["5 active social links", "Custom profile + photo + bio", "QR code for sharing", "Basic analytics", "Permanent — no card needed"];
const PREMIUM = ["Unlimited active links", "Personal AI text assistant (Jasmine)", "Custom themes & presets", "Detailed analytics", "Priority support", "Voice assistant — coming soon"];

export default function HomePricingComparison() {
  return (
    <section className="px-6 py-20 bg-[#08080a] border-t border-white/8" id="pricing">
      <div className="mx-auto max-w-4xl">
        <p className="text-center text-xs font-bold uppercase tracking-[.22em] text-[#c990a6]">Pricing</p>
        <h2 className="mt-3 text-center font-heading text-3xl font-bold text-white sm:text-4xl">Free forever. Premium when you're ready.</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {/* Free */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7">
            <h3 className="text-lg font-bold text-white">Free</h3>
            <p className="mt-1 text-sm text-white/50">Everything to get started.</p>
            <p className="mt-5 text-4xl font-bold text-white">$0<span className="text-base font-normal text-white/40">/mo</span></p>
            <Link to="/register" className="mt-5 block rounded-full border border-white/20 py-3 text-center text-sm font-bold text-white transition hover:border-white/40">Start Free</Link>
            <ul className="mt-6 space-y-2.5">
              {FREE.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-white/70"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{f}</li>
              ))}
              <li className="flex items-start gap-2.5 text-sm text-white/40"><X className="mt-0.5 h-4 w-4 shrink-0 text-white/30" />Personal AI assistant</li>
            </ul>
          </div>
          {/* Premium */}
          <div className="relative rounded-2xl border border-fuchsia-500/30 bg-gradient-to-b from-fuchsia-500/8 to-transparent p-7">
            <span className="absolute -top-3 left-7 rounded-full bg-fuchsia-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">14-day trial</span>
            <h3 className="text-lg font-bold text-white">Premium</h3>
            <p className="mt-1 text-sm text-white/50">Unlock your AI assistant and everything.</p>
            <p className="mt-5 text-4xl font-bold text-white">$10<span className="text-base font-normal text-white/40">/mo</span></p>
            <Link to="/register" className="mt-5 block rounded-full bg-fuchsia-500 py-3 text-center text-sm font-bold text-white transition hover:bg-fuchsia-400">Try Premium Free</Link>
            <p className="mt-2 text-center text-xs text-white/45">Free for 14 days. No card required. $10/month after.</p>
            <ul className="mt-6 space-y-2.5">
              {PREMIUM.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-white/80"><Check className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-400" />{f}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-white/45">
          <Link to="/pricing" className="font-semibold text-fuchsia-300 hover:underline">Compare all plans</Link>
        </p>
      </div>
    </section>
  );
}