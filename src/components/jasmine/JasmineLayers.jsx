import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, DollarSign, UserPen, Film, Users, BarChart3, Lock, Sparkles, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const FREE_FEATURES = [
  { icon: MessageCircle, title: "Platform help", body: "How to create a profile, claim a username, add links, upload Baddie Reels, and share with QR or NFC." },
  { icon: DollarSign, title: "Sales concierge", body: "Plans, pricing, trials, and the First 1000 offer — with links to Pricing and Billing." },
];

const PREMIUM_FEATURES = [
  { icon: UserPen, title: "Profile Builder", body: "Jasmine writes your bio, headline, and link titles in your own voice." },
  { icon: Film, title: "Content Creator", body: "Baddie Reels captions and content ideas tailored to your niche." },
  { icon: Users, title: "Lead Capture", body: "A Jasmine widget on your profile greets visitors, answers questions, and collects their name, email, and phone into your lead list." },
  { icon: BarChart3, title: "Analytics Coach", body: "Plain-language insights from your views and clicks, with one suggested action." },
];

export default function JasmineLayers() {
  const [premium, setPremium] = useState(null);
  useEffect(() => {
    let alive = true;
    base44.auth.me().then((me) => {
      if (!me || !alive) { if (alive) setPremium(false); return; }
      base44.functions.invoke("getPremiumEntitlement", {}).then((res) => { if (alive) setPremium(!!res.data?.premium); }).catch(() => { if (alive) setPremium(false); });
    }).catch(() => { if (alive) setPremium(false); });
    return () => { alive = false; };
  }, []);

  return (
    <section className="mt-9" aria-label="What Jasmine can do">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">What Jasmine can do</p>

      {/* Free layer */}
      <div className="rounded-2xl p-4 bg-white/[0.04] border border-white/10">
        <p className="text-sm font-bold text-white/90 mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-fuchsia-400" /> Free for everyone</p>
        <div className="space-y-2.5">
          {FREE_FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex items-start gap-3">
                <span className="shrink-0 w-9 h-9 rounded-lg grid place-items-center bg-fuchsia-500/15 text-fuchsia-400"><Icon className="w-4 h-4" /></span>
                <div>
                  <p className="text-[14px] font-semibold">{f.title}</p>
                  <p className="text-[12px] leading-relaxed text-white/55">{f.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Premium layer */}
      <div className="mt-3 rounded-2xl p-4 bg-white/[0.04] border border-fuchsia-500/20">
        <p className="text-sm font-bold text-white/90 mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-fuchsia-400" /> Premium with Jasmine</p>
        <div className="space-y-2.5">
          {PREMIUM_FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex items-start gap-3">
                <span className="shrink-0 w-9 h-9 rounded-lg grid place-items-center bg-fuchsia-500/15 text-fuchsia-400"><Icon className="w-4 h-4" /></span>
                <div>
                  <p className="text-[14px] font-semibold">{f.title}</p>
                  <p className="text-[12px] leading-relaxed text-white/55">{f.body}</p>
                </div>
              </div>
            );
          })}
        </div>
        {premium === null ? (
          <div className="mt-4 flex items-center gap-2 text-xs text-white/40"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking your plan…</div>
        ) : premium ? (
          <p className="mt-4 text-xs text-emerald-300 font-medium">You have Premium — these are unlocked. Ask Jasmine in chat.</p>
        ) : (
          <div className="mt-4 rounded-xl p-3 bg-fuchsia-500/5 border border-fuchsia-500/20 text-center">
            <p className="text-xs text-white/60 flex items-center justify-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Premium features are locked on the free plan.</p>
            <Link to="/dashboard?tab=pro" className="mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #ec4899, #be185d)" }}>Upgrade to Premium — $10/mo</Link>
            <Link to="/pricing" className="mt-2 block text-xs text-white/40 hover:text-white/60">See all plans</Link>
          </div>
        )}
      </div>
    </section>
  );
}