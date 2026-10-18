import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Film, CheckCircle2, Clock, Lock, Sparkles } from "lucide-react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";
import useVibesCounter from "@/hooks/useVibesCounter";
import MobileNav from "@/components/nav/MobileNav";

// First-1000 Vibes trial landing page. Public; the live counter comes from
// getCountersVibesTrial. A signed-in member with a profile can claim; everyone
// else is sent to sign up / create a profile first.

export default function VibesTrial() {
  const { counters, spotsLeft, claimsUsed, counterLoading, counterError, refreshCounters } = useVibesCounter();
  const [user, setUser] = useState(null);
  const [entitlement, setEntitlement] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const ok = await base44.auth.isAuthenticated().catch(() => false);
    if (ok) {
      const me = await base44.auth.me().catch(() => null);
      setUser(me);
      const ent = await base44.functions.invoke("getPremiumEntitlement", {}).then((r) => r.data).catch(() => null);
      setEntitlement(ent);
    }
    setLoading(false);
  };

  useSeoMeta(VIBES_PAGE_META["/vibes-trial"]);
  useEffect(() => { load(); }, []);

  const claim = async () => {
    setClaiming(true);
    try {
      const res = await base44.functions.invoke("claimVibesTrial", {});
      const data = res.data || {};
      if (data.error) throw new Error(data.error);
      if (data.reason === "already_claimed") {
        toast({ title: "You've already claimed this" });
      } else if (data.reason === "campaign_full") {
        toast({ title: "All 1000 spots are taken", variant: "destructive" });
      } else if (data.claimed) {
        toast({ title: "You're in!", description: "1 month of BaddieVibes is yours." });
      }
      const [ent] = await Promise.all([
        base44.functions.invoke("getPremiumEntitlement", {}).then((r) => r.data).catch(() => null),
        refreshCounters(),
      ]);
      setEntitlement(ent);
    } catch (e) {
      toast({ title: e.message || "Couldn't claim", variant: "destructive" });
    } finally {
      setClaiming(false);
    }
  };

  const campaignFull = counters != null && spotsLeft === 0;
  const vibesTrial = entitlement?.vibes_trial;
  const alreadyClaimed = !!vibesTrial?.exists;
  const trialActive = !!vibesTrial?.active;
  const trialExpired = alreadyClaimed && !trialActive;
  const isPremium = !!entitlement?.premium;
  const hasProfile = !!entitlement?.profile_id;

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <header className="border-b border-white/10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
          <Link to="/" className="font-serif text-lg font-semibold">BaddieLink<sup className="ml-0.5 text-[8px] text-fuchsia-400">™</sup></Link>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">Dashboard</Link>
            <MobileNav />
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-12">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-fuchsia-200">
            <Sparkles className="h-3.5 w-3.5" /> First 1000 baddies only
          </span>
          <h1 className="mt-5 font-heading text-4xl sm:text-5xl font-black leading-tight">
            1 Month of <span className="text-fuchsia-400">BaddieVibes</span> — Free. First 1000 baddies only.
          </h1>
          <p className="mt-3 text-white/60 text-base leading-relaxed">
            Add TikTok, Instagram and YouTube videos to your profile, upload native videos, and pin your
            best vibe to the top. No card, no charge — just 30 days on us.
          </p>
        </div>

        {/* Live counter */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
          {counterLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-fuchsia-400 mx-auto" />
          ) : counterError && !counters ? (
            <p role="status" className="text-sm">Available spots could not be loaded. <button type="button" onClick={() => refreshCounters()} className="underline">Try again</button></p>
          ) : (
            <>
              <p className="text-5xl font-black text-fuchsia-400">{spotsLeft.toLocaleString()}</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-white/50">spots left of 1,000</p>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500" style={{ width: `${Math.min(100, (claimsUsed / 1000) * 100)}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-white/40">{(claimsUsed ?? 0).toLocaleString()} claimed</p>
            </>
          )}
        </div>

        {/* CTA card */}
        <div className="mt-6 rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/[0.06] p-6">
          {loading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
          ) : isPremium ? (
            <div className="text-center">
              <CheckCircle2 className="h-8 w-8 text-fuchsia-400 mx-auto" />
              <p className="mt-2 font-bold">You're already Premium</p>
              <p className="mt-1 text-sm text-white/60">BaddieVibes is included in your plan.</p>
              <Link to="/dashboard?tab=reels" className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">
                Go to My BaddieVibes
              </Link>
            </div>
          ) : alreadyClaimed && trialActive ? (
            <div className="text-center">
              <CheckCircle2 className="h-8 w-8 text-fuchsia-400 mx-auto" />
              <p className="mt-2 font-bold">You're in!</p>
              <p className="mt-1 text-sm text-white/60">
                Your free Vibes end in <strong className="text-white">{vibesTrial.days_left} day{vibesTrial.days_left === 1 ? "" : "s"}</strong>.
              </p>
              <Link to="/dashboard?tab=reels" className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">
                Go to My BaddieVibes
              </Link>
            </div>
          ) : alreadyClaimed && trialExpired ? (
            <div className="text-center">
              <Clock className="h-8 w-8 text-white/40 mx-auto" />
              <p className="mt-2 font-bold">Your free month ended</p>
              <p className="mt-1 text-sm text-white/60">Keep your vibes with Premium.</p>
              <Link to="/pricing" className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">
                Go Premium ($10/mo)
              </Link>
            </div>
          ) : campaignFull ? (
            <div className="text-center">
              <Lock className="h-8 w-8 text-white/40 mx-auto" />
              <p className="mt-2 font-bold">All 1,000 spots are taken</p>
              <p className="mt-1 text-sm text-white/60">The campaign is full — but you can still get Vibes with Premium.</p>
              <Link to="/pricing" className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">
                Go Premium ($10/mo)
              </Link>
            </div>
          ) : !user ? (
            <div className="text-center">
              <p className="font-bold">Claim your free month</p>
              <p className="mt-1 text-sm text-white/60">Log in or sign up, then claim your spot.</p>
              <div className="mt-4 flex flex-col sm:flex-row justify-center gap-2">
                <Link to="/register?returnTo=%2Fvibes-trial" className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">Sign up free</Link>
                <Link to="/login?returnTo=%2Fvibes-trial" className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/20 px-6 text-sm font-bold text-white hover:bg-white/10">Log in</Link>
              </div>
            </div>
          ) : !hasProfile ? (
            <div className="text-center">
              <p className="font-bold">Create your profile first</p>
              <p className="mt-1 text-sm text-white/60">You need a BaddieLink profile to claim Vibes.</p>
              <Link to="/onboarding" className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white">
                Create my profile
              </Link>
            </div>
          ) : (
            <div className="text-center">
              <p className="font-bold">Your spot is waiting</p>
              <p className="mt-1 text-sm text-white/60">One claim per member. Your free month starts the moment you claim.</p>
              <Button onClick={claim} disabled={claiming} className="mt-4 min-h-[44px] rounded-full bg-fuchsia-500 px-8 text-sm font-bold hover:bg-fuchsia-400">
                {claiming ? <Loader2 className="h-4 w-4 animate-spin" /> : "Claim my free month"}
              </Button>
            </div>
          )}
        </div>

        {/* What's included */}
        <div className="mt-8 grid gap-3">
          {[
            { icon: Film, title: "Video links", desc: "TikTok, Instagram and YouTube videos on your BaddieVibes strip." },
            { icon: Sparkles, title: "Native video upload", desc: "Upload your own MP4/MOV — up to 3 minutes, hosted and played on tap." },
            { icon: CheckCircle2, title: "Pin to top", desc: "Pin your best vibe to the top of your profile." },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <f.icon className="h-5 w-5 shrink-0 text-fuchsia-400" />
              <div>
                <p className="text-sm font-bold">{f.title}</p>
                <p className="text-[12px] text-white/55 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-white/40">
          The free trial unlocks BaddieVibes only. Baddie AI and the member Store stay Premium-only —
          upgrade any time in <Link to="/pricing" className="underline text-fuchsia-300">Billing</Link>.
        </p>
      </main>
    </div>
  );
}