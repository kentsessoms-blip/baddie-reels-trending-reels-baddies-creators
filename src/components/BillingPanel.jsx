import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { CreditCard, Loader2, Check, Sparkles, Mic, Zap } from "lucide-react";

// Dashboard billing: new customers can only purchase BaddieLink Premium
// ($10/month). Legacy plan subscribers (Basic/Pro/VIP) keep their contracted
// entitlements and manage them via the Stripe customer portal — their plans
// are never shown as new purchasable options.
export default function BillingPanel({ profile }) {
  const [busy, setBusy] = useState("");
  const [purchase, setPurchase] = useState(null);
  const [packs, setPacks] = useState([]);
  const [allowance, setAllowance] = useState(null);
  const [loadingVoice, setLoadingVoice] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    base44.entities.Base44Purchase.filter({ profile_id: profile.id }, { sort: "-updated_date", limit: 1 })
      .then((page) => setPurchase(page.items?.[0] || null))
      .catch(() => setPurchase(null));
  }, [profile?.id]);

  useEffect(() => {
    base44.functions.invoke("getVoicePacks", {})
      .then((res) => setPacks(res.data?.packs || []))
      .catch(() => setPacks([]))
      .finally(() => setLoadingVoice(false));
  }, []);

  useEffect(() => {
    if (!profile?.id) return;
    base44.functions.invoke("getVoiceAllowance", { profile_id: profile.id })
      .then((res) => setAllowance(res.data || null))
      .catch(() => setAllowance(null));
  }, [profile?.id]);

  const buyPack = async (sku) => {
    setBusy(sku);
    try {
      const res = await base44.functions.invoke("createVoicePackCheckout", { sku, origin: window.location.origin });
      if (res.data?.url) { base44.analytics.track({ eventName: "voice_pack_checkout_started", properties: { sku } }); window.location.href = res.data.url; }
      else throw new Error(res.data?.error || "Unable to start checkout");
    } catch (error) { toast({ title: error.message || "Unable to start checkout", variant: "destructive" }); }
    finally { setBusy(""); }
  };

  const checkout = async () => {
    setBusy("premium");
    try {
      const res = await base44.functions.invoke("create-checkout", { productId: "premium_monthly" });
      if (res.data?.redirectUrl) { base44.analytics.track({ eventName: "paid_upgrade_started", properties: { sku: "premium_monthly" } }); window.location.href = res.data.redirectUrl; }
      else throw new Error(res.data?.error || "Unable to start checkout");
    } catch (error) { toast({ title: error.message || "Unable to start checkout", variant: "destructive" }); }
    finally { setBusy(""); }
  };
  const cancel = async () => {
    setBusy("cancel");
    try {
      const res = await base44.functions.invoke("cancelBase44Subscription", {});
      if (!res.data?.ok) throw new Error(res.data?.error || "Unable to cancel membership");
      setPurchase((current) => current ? { ...current, status: "canceling" } : current);
      toast({ title: "Cancellation requested", description: "Your Premium access stays active until the end of the current billing period." });
    } catch (error) { toast({ title: error.message || "Unable to cancel membership", variant: "destructive" }); }
    finally { setBusy(""); }
  };
  const portal = async () => {
    setBusy("portal");
    try {
      const res = await base44.functions.invoke("createCustomerPortal", { origin: window.location.origin });
      if (res.data?.url) window.location.href = res.data.url;
      else throw new Error(res.data?.error || "Unable to open billing");
    } catch (error) { toast({ title: error.message || "Unable to open billing", variant: "destructive" }); }
    finally { setBusy(""); }
  };
  const status = profile.subscription_status;
  const isFree = !profile.subscription_plan || profile.subscription_plan === "free";

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <p className="text-xs uppercase tracking-widest text-white/40">Current plan</p>
        <h2 className="text-xl font-bold mt-1 capitalize">{isFree ? "Free" : "BaddieLink Premium"}</h2>
        <p className={`text-sm mt-1 ${status === "past_due" ? "text-red-300" : "text-white/50"}`}>{status === "past_due" ? "Payment failed — update your payment method." : status ? `Billing status: ${status}` : "No subscription required."}</p>
        {purchase?.status === "paid" && <Button onClick={cancel} disabled={!!busy} variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10">{busy === "cancel" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel membership"}</Button>}
        {purchase?.status === "canceling" && <p className="mt-4 text-xs text-white/50">Your membership is set to end after the current billing period.</p>}
        {profile.stripe_customer_id && !purchase?.subscription_id && <Button onClick={portal} disabled={!!busy} variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10"><CreditCard className="w-4 h-4 mr-2" />Manage legacy billing</Button>}
      </div>

      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-2"><Mic className="w-5 h-5 text-fuchsia-400" /><h3 className="font-bold text-lg">Voice Minutes</h3></div>
        {allowance ? (
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-white">{allowance.remaining_label || "0 min"}</span>
              <span className="text-xs text-white/40">remaining this month</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-fuchsia-500 to-pink-500" style={{ width: `${Math.min(100, ((allowance.remaining_seconds || 0) / Math.max(1, (allowance.included_seconds || 0) + (allowance.purchased_seconds || 0))) * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-white/40">
              {Math.round((allowance.used_seconds || 0) / 60)} min used · {Math.round((allowance.included_seconds || 0) / 60)} min included
              {(allowance.purchased_seconds || 0) > 0 && ` · ${Math.round((allowance.purchased_seconds || 0) / 60)} min purchased`}
            </p>
          </div>
        ) : <p className="mt-2 text-sm text-white/40">Voice minutes available after checkout.</p>}
      </div>

      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-2"><Zap className="w-5 h-5 text-fuchsia-400" /><h3 className="font-bold text-lg">Add Minutes</h3></div>
        <p className="mt-1 text-sm text-white/50">Top-up minutes never expire — they carry over across billing periods and plan changes.</p>
        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          {loadingVoice ? (
            <div className="sm:col-span-3 flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-white/40" /></div>
          ) : packs.length === 0 ? (
            <p className="sm:col-span-3 text-sm text-white/40 py-2">Voice packs are being configured. Check back soon.</p>
          ) : packs.map((pack) => (
            <div key={pack.sku} className={`relative flex flex-col p-4 rounded-xl border ${pack.popular ? "border-fuchsia-500/50 bg-fuchsia-500/5" : "border-white/10 bg-white/[0.02]"}`}>
              {pack.popular && <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-fuchsia-500 text-[9px] font-bold tracking-wider text-white">MOST POPULAR</span>}
              <p className="font-bold text-sm">{pack.label}</p>
              <p className="mt-1 text-2xl font-black text-white">{pack.minutes}<span className="text-sm font-medium text-white/40"> min</span></p>
              <p className="mt-1 text-lg font-bold text-fuchsia-300">{pack.price_display}</p>
              <Button onClick={() => buyPack(pack.sku)} disabled={!!busy} className="mt-3 w-full rounded-lg bg-gradient-to-r from-fuchsia-500 to-pink-500 text-xs">
                {busy === pack.sku ? <Loader2 className="w-4 h-4 animate-spin" /> : "Buy"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {isFree && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 border border-fuchsia-500/20">
          <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-fuchsia-400" /><h3 className="font-bold text-lg">BaddieLink Premium</h3></div>
          <p className="text-2xl font-black mt-2 text-fuchsia-300">$10<span className="text-sm font-medium text-white/40">/month</span></p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Unlimited active links</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Neon and Luxury theme presets</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Full analytics & link scheduling</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Lead capture & payment buttons</li>
          </ul>
          <Button onClick={checkout} disabled={!!busy} className="mt-5 w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {busy === "premium" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upgrade to Premium — $10/month"}
          </Button>
        </div>
      )}

      <p className="text-xs text-white/40">Free requires no checkout. Need help? <Link to="/help" className="underline">Support</Link></p>
    </div>
  );
}