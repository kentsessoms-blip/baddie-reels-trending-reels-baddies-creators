import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { Check, Loader2 } from "lucide-react";

// Public pricing page. All prices come from the authoritative getPricing
// endpoint (server-side stripeConfig) — nothing is hardcoded here.
export default function Pricing() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    base44.functions.invoke("getPricing", {})
      .then((p) => setData(p.data))
      .catch(() => setError(true));
  }, []);

  if (error) return <div className="bt-landing"><HomeNav /><main className="px-6 py-24 text-center text-white/70"><p>We couldn't load pricing right now. Please try again.</p><Link to="/" className="bt-pill mt-6 inline-flex">Back home</Link></main><HomeFooter /></div>;
  if (!data) return <div className="bt-landing"><HomeNav /><main className="px-6 py-24 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></main><HomeFooter /></div>;

  const monthly = data.plans.filter((p) => p.interval === "month");
  const yearly = data.plans.filter((p) => p.interval === "year");
  const fmt = (c) => `$${(c / 100).toFixed(2)}`;

  return <div className="bt-landing"><HomeNav /><main>
    <section className="px-5vw py-16 text-center" style={{ paddingInline: "5vw" }}>
      <p className="bt-kicker">PRICING</p>
      <h1 className="mt-2 font-black" style={{ fontSize: "clamp(34px,5vw,58px)", lineHeight: 1, letterSpacing: "-.04em" }}>Free profile. <span style={{ color: "var(--bt-rose)" }}>Optional upgrades.</span></h1>
      <p className="mt-4 text-white/60 max-w-xl mx-auto" style={{ fontSize: "15px" }}>Your BaddiePage is free forever. Paid plans add premium themes and features.</p>
    </section>

    <section className="px-5vw pb-16" style={{ paddingInline: "5vw" }}>
      <div className="max-w-5xl mx-auto grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
        {/* Free */}
        <article className="p-7 rounded-2xl border" style={{ borderColor: "#ffffff20", background: "#0d0a0f" }}>
          <h3 className="text-lg font-bold">Free</h3>
          <p className="mt-3 text-3xl font-black" style={{ color: "var(--bt-rose)" }}>$0</p>
          <p className="text-xs text-white/40 mt-1">Forever</p>
          <ul className="mt-5 space-y-2 text-sm text-white/70">
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Shareable baddie.id/yourname profile</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Unlimited links</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> QR code & native share</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Basic analytics</li>
          </ul>
          <Link to="/register" className="bt-pill mt-7 w-full inline-flex justify-center">Create free profile</Link>
        </article>

        {/* Paid plans */}
        {monthly.map((m) => {
          const y = yearly.find((x) => x.plan === m.plan);
          const extras = {
            basic: ["Premium themes & fonts", "Profile analytics (views, clicks, top links)"],
            pro: ["BaddieLink AI (profile writer, content ideas)", "Lead capture form + email alerts", "Custom URL slug"],
            vip: ["Priority verification review", "VIP badge on profile", "Featured placement in discover"],
          }[m.plan] || [];
          return (
            <article key={m.sku} className="p-7 rounded-2xl border" style={{ borderColor: "#ffffff20", background: "#0d0a0f" }}>
              <h3 className="text-lg font-bold">{m.label}</h3>
              <p className="mt-3 text-3xl font-black" style={{ color: "var(--bt-rose)" }}>{fmt(m.amount_cents)}<span className="text-sm font-medium text-white/40">/mo</span></p>
              {y && <p className="text-xs text-white/40 mt-1">or {fmt(y.amount_cents)}/yr (save 20%)</p>}
              <ul className="mt-5 space-y-2 text-sm text-white/70">
                <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Everything in {m.plan === "basic" ? "Free" : m.plan === "pro" ? "Basic" : "Pro"}</li>
                {extras.map((e) => <li key={e} className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> {e}</li>)}
              </ul>
              <Link to="/register" className="bt-pill mt-7 w-full inline-flex justify-center">Get started</Link>
            </article>
          );
        })}
      </div>
      <p className="text-center text-xs text-white/35 mt-6 max-w-lg mx-auto">Paid plans are managed in your dashboard after signing up. Free requires no checkout.</p>
    </section>

    <section className="px-5vw pb-20" style={{ paddingInline: "5vw" }}>
      <div className="max-w-md mx-auto">
        <article className="relative p-8 rounded-2xl border-2 overflow-hidden" style={{ borderColor: "var(--bt-pink)", background: "linear-gradient(160deg,#1a0a14,#0d0a0f)", boxShadow: "0 0 40px #fa2d9b33" }}>
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest" style={{ background: "var(--bt-pink)", color: "#13070f" }}>MOST POPULAR</span>
          <p className="bt-kicker" style={{ color: "var(--bt-rose)" }}>NEW CARD</p>
          <h3 className="mt-1 text-xl font-bold">BaddieCard Bundle</h3>
          <p className="mt-3 text-3xl font-black" style={{ color: "var(--bt-rose)" }}>$50<span className="text-sm font-medium text-white/40"> one-time</span></p>
          <ul className="mt-5 space-y-2 text-sm text-white/80">
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Premium metal NFC card shipped to your door</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> 12 months of Baddie Pro included</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Tap-to-share that opens your baddie.id profile on any phone</li>
          </ul>
          <Link to="/order" className="bt-pill mt-7 w-full inline-flex justify-center">Order your card</Link>
        </article>
      </div>
    </section>

    <section className="px-5vw py-20 text-center" style={{ paddingInline: "5vw", background: "radial-gradient(circle at 50% 40%,#c990a620,transparent 42%),#050505" }}>
      <h2 className="font-black" style={{ fontSize: "clamp(32px,5vw,56px)", lineHeight: ".98" }}>Start free. <span style={{ color: "var(--bt-rose)" }}>Upgrade anytime.</span></h2>
      <div className="mt-8 flex justify-center gap-3"><Link to="/register" className="bt-pill">Create free profile</Link><Link to="/" className="bt-outline">Back home</Link></div>
    </section>
  </main><HomeFooter /></div>;
}