import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import MembershipOffers from "@/components/membership/MembershipOffers";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { Check, Loader2, Sparkles, Mic, MessageSquare, Lock } from "lucide-react";
import { TRIAL_HEADLINE, TRIAL_DISCLOSURE, PREMIUM_PRICE_LABEL, PREMIUM_SUBHEADLINE, VOICE_STATUS, VOICE_DISCLAIMER } from "@/lib/premiumTrialCopy";

// Public pricing page. New customers see Free + BaddieLink Premium ($10/mo).
// The retired Basic/Pro/VIP tiers are no longer sold and no longer exist as
// options: existing paid members were consolidated into Premium. The unverified
// brushed-metal bundle is removed.
// Voice is "Coming soon" until a provider is configured — never sold as working.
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

  const premiumPlan = (data.plans || []).find((p) => p.plan === "premium" && p.interval === "month");
  const fmt = (c) => `$${(c / 100).toFixed(2)}`;

  if (data.membership?.checkout_enabled) return <div className="bt-landing"><HomeNav /><main><MembershipOffers catalog={data.membership} /><p className="text-center text-sm text-white/60 pb-12 px-5">Existing Premium members keep their current price and benefits. <Link to="/dashboard?tab=pro" className="underline">Manage your membership</Link>.</p></main><HomeFooter /></div>;

  return <div className="bt-landing"><HomeNav /><main>
    <MembershipOffers catalog={data.membership} />
    <div className="text-center text-xs uppercase tracking-widest text-white/50 mt-8">Current membership offer</div>
    {/* Hero: the price and what the buyer gets, not a feature that isn't live. */}
    <section className="px-5vw py-16 text-center" style={{ paddingInline: "5vw", background: "radial-gradient(circle at 50% 30%,#c990a620,transparent 50%),#050505" }}>
      <p className="bt-kicker">PRICING</p>
      <h1 className="mt-3 font-black max-w-3xl mx-auto" style={{ fontSize: "clamp(36px,5.5vw,64px)", lineHeight: 1, letterSpacing: "-.04em" }}>
        Free forever.<br />Premium is {PREMIUM_PRICE_LABEL} a month.
      </h1>
      <p className="mt-5 text-white/60 max-w-2xl mx-auto leading-relaxed" style={{ fontSize: "16px" }}>
        Unlimited social links, premium themes, full analytics and AI text tools. Cancel anytime and your free profile stays yours.
      </p>
      <div className="mt-8 flex justify-center gap-3 flex-wrap">
        <Link to="/register" className="bt-pill bt-large">Create free profile</Link>
        <Link to="/register" className="bt-outline bt-large">Get Premium</Link>
      </div>
    </section>

    {/* Trial disclosure */}
    <section className="pb-10 text-center" style={{ paddingInline: "5vw" }}>
      <p className="font-black" style={{ fontSize: "clamp(20px,3vw,30px)", color: "var(--bt-rose)", lineHeight: 1.15 }}>{TRIAL_HEADLINE}</p>
      <p className="mt-3 text-sm text-white/60 max-w-2xl mx-auto leading-relaxed">{TRIAL_DISCLOSURE}</p>
    </section>

    {/* Plans: Free + Premium */}
    <section className="px-5vw pb-16" style={{ paddingInline: "5vw" }}>
      <div className="max-w-4xl mx-auto grid gap-5 md:grid-cols-2">
        {/* Free */}
        <article className="p-8 rounded-2xl border" style={{ borderColor: "#ffffff20", background: "#0d0a0f" }}>
          <h3 className="text-xl font-bold">Free</h3>
          <p className="mt-3 text-4xl font-black" style={{ color: "var(--bt-rose)" }}>$0<span className="text-sm font-medium text-white/40"> /forever</span></p>
          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Profile at baddielink.me/username</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> 5 active social links (unlimited during trial)</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Personal QR code</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Basic themes & customization</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> NFC product connection</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Basic view counter</li>
            <li className="flex gap-2"><Lock className="w-4 h-4 text-white/30 shrink-0" /> No owner AI tools or personal AI</li>
          </ul>
          <Link to="/register" className="bt-pill mt-8 w-full inline-flex justify-center">Create free profile</Link>
        </article>

        {/* Premium */}
        {premiumPlan && (
          <article className="relative p-8 rounded-2xl border-2 overflow-hidden" style={{ borderColor: "var(--bt-pink)", background: "linear-gradient(160deg,#1a0a14,#0d0a0f)", boxShadow: "0 0 40px #fa2d9b33" }}>
            <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest" style={{ background: "var(--bt-pink)", color: "#13070f" }}>RECOMMENDED</span>
            <h3 className="text-xl font-bold">BaddieLink Premium</h3>
            <p className="mt-3 text-4xl font-black" style={{ color: "var(--bt-rose)" }}>{fmt(premiumPlan.amount_cents)}<span className="text-sm font-medium text-white/40">/mo</span></p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-white/45">Everything in Free, plus:</p>
            <ul className="mt-3 space-y-3 text-sm text-white/80">
              <li className="flex gap-2"><Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" /> Your own personal AI assistant (Jasmine) — <span style={{ color: "var(--bt-rose)" }}>{VOICE_STATUS}</span></li>
              <li className="flex gap-2"><MessageSquare className="w-4 h-4 text-fuchsia-400 shrink-0" /> AI text: bio writer, captions, content ideas</li>
              <li className="flex gap-2"><Mic className="w-4 h-4 text-fuchsia-400 shrink-0" /> Personal AI voice assistant — <span style={{ color: "var(--bt-rose)" }}>{VOICE_STATUS}</span></li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> 20 min/month shared voice per profile</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Unlimited social links</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Full analytics & link scheduling</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Lead capture, Book Me, payment buttons</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Premium themes & reduced branding</li>
            </ul>
            <Link to="/register" className="bt-pill mt-8 w-full inline-flex justify-center">Get Premium</Link>
          </article>
        )}
      </div>

      {/* Voice disclaimer */}
      <p className="text-center text-xs text-white/40 mt-8 max-w-lg mx-auto leading-relaxed">{VOICE_DISCLAIMER}</p>

      {/* Retired tiers note */}
      <p className="text-center text-xs text-white/30 mt-4 max-w-lg mx-auto leading-relaxed">
        There is one paid plan: Premium. Paid members from our earlier tiers keep Premium features — manage your plan in your dashboard. Physical NFC hardware is sold separately.
      </p>
    </section>

    {/* Personal AI assistant: secondary, and clearly not available yet. */}
    <section className="px-5vw pb-16" style={{ paddingInline: "5vw" }}>
      <div className="max-w-4xl mx-auto rounded-2xl border p-7" style={{ borderColor: "#ffffff20", background: "#0d0a0f" }}>
        <p className="text-[10px] font-extrabold uppercase tracking-[.2em]" style={{ color: "var(--bt-rose)" }}>Coming soon</p>
        <h2 className="mt-2 text-xl font-bold">Your own personal AI assistant</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{PREMIUM_SUBHEADLINE}</p>
      </div>
    </section>

    <section className="px-5vw py-20 text-center" style={{ paddingInline: "5vw", background: "radial-gradient(circle at 50% 40%,#c990a620,transparent 42%),#050505" }}>
      <h2 className="font-black" style={{ fontSize: "clamp(32px,5vw,56px)", lineHeight: ".98" }}>Start free. <span style={{ color: "var(--bt-rose)" }}>Upgrade anytime.</span></h2>
      <div className="mt-8 flex justify-center gap-3"><Link to="/register" className="bt-pill">Create free profile</Link><Link to="/" className="bt-outline">Back home</Link></div>
    </section>
  </main><HomeFooter /></div>;
}