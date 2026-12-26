import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import MembershipOffers, { useMembershipCatalog } from "@/components/membership/MembershipOffers";
import { CreditCard, Loader2, Check, Sparkles } from "lucide-react";

// Dashboard billing: new customers can only purchase BaddieLink Premium
// ($10/month). Legacy plan subscribers (Basic/Pro/VIP) keep their contracted
// entitlements and manage them via the Stripe customer portal — their plans
// are never shown as new purchasable options.
export default function BillingPanel({ profile }) {
  const [busy, setBusy] = useState("");
  const { catalog } = useMembershipCatalog();
  const [purchase, setPurchase] = useState(null);
  const [entitlement, setEntitlement] = useState(null);

  useEffect(() => {
    if (!profile?.id) return;
    base44.entities.Base44Purchase.filter({ profile_id: profile.id }, { sort: "-updated_date", limit: 1 })
      .then((page) => setPurchase((Array.isArray(page) ? page : page.items)?.[0] || null))
      .catch(() => setPurchase(null));
    base44.functions.invoke("getPremiumEntitlement", {})
      .then((res) => setEntitlement(res.data || null))
      .catch(() => setEntitlement(null));
  }, [profile?.id]);


  const checkout = async (productId = "premium_monthly") => {
    setBusy(productId);
    try {
      const res = await base44.functions.invoke("create-checkout", { productId });
      if (res.data?.redirectUrl) { base44.analytics.track({ eventName: "paid_upgrade_started", properties: { sku: productId } }); window.location.href = res.data.redirectUrl; }
      else throw new Error(res.data?.error || "Unable to start checkout");
    } catch (error) { toast({ title: error.message || "Unable to start checkout", variant: "destructive" }); }
    finally { setBusy(""); }
  };
  // Optimistic: the plan reads as canceling straight away, and goes back to its
  // previous state with a toast if the request fails.
  const cancel = async () => {
    const previous = purchase;
    setPurchase((current) => current ? { ...current, status: "canceling" } : current);
    setBusy("cancel");
    try {
      const res = await base44.functions.invoke("cancelBase44Subscription", {});
      if (!res.data?.ok) throw new Error(res.data?.error || "Unable to cancel membership");
      toast({ title: "Cancellation requested", description: "Your Premium access stays active until the end of the current billing period." });
    } catch (error) {
      setPurchase(previous);
      toast({ title: error.message || "Unable to cancel membership", variant: "destructive" });
    }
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
  const promoActive = entitlement?.source === "premium_promo";
  const isVip = !isFree && ["paid", "canceling"].includes(purchase?.status) && String(purchase?.product_id || "").startsWith("member_vip_");
  const newOffer = catalog?.checkout_enabled === true;

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <p className="text-xs uppercase tracking-widest text-white/40">Current plan</p>
        <h2 className="text-xl font-bold mt-1 capitalize">{promoActive ? "Premium, temporarily free" : isFree ? "Free" : isVip ? "BaddieLink VIP" : "BaddieLink Premium"}</h2>
        <p className={`text-sm mt-1 ${status === "past_due" ? "text-red-300" : "text-white/50"}`}>{promoActive ? "Premium is free for all members until Nov 18, 2026. No card is needed and there is no automatic paid conversion." : status === "past_due" ? "Payment failed — update your payment method." : status ? `Billing status: ${status}` : "No subscription required."}</p>
        {purchase?.status === "paid" && <Button onClick={cancel} disabled={!!busy} variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10">{busy === "cancel" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel membership"}</Button>}
        {purchase?.status === "canceling" && <p className="mt-4 text-xs text-white/50">Your membership is set to end after the current billing period.</p>}
        {profile.stripe_customer_id && !purchase?.subscription_id && <Button onClick={portal} disabled={!!busy} variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10"><CreditCard className="w-4 h-4 mr-2" />Manage legacy billing</Button>}
      </div>


      {catalog && !promoActive && <MembershipOffers catalog={catalog} paid={!isFree || profile.membership_comped === true || ["active", "trialing", "past_due", "incomplete"].includes(status)} onCheckout={checkout} busy={busy} compact />}
      {isFree && !promoActive && !newOffer && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 border border-fuchsia-500/20">
          <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-fuchsia-400" /><h3 className="font-bold text-lg">BaddieLink Premium</h3></div>
          <p className="text-2xl font-black mt-2 text-fuchsia-300">$10<span className="text-sm font-medium text-white/40">/month</span></p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Unlimited active links</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Neon and Luxury theme presets</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Full analytics & link scheduling</li>
            <li className="flex gap-2"><Check className="w-4 h-4 text-fuchsia-400 shrink-0" /> Lead capture & payment buttons</li>
          </ul>
          <Button onClick={() => checkout()} disabled={!!busy} className="mt-5 w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {busy === "premium_monthly" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upgrade to Premium — $10/month"}
          </Button>
        </div>
      )}

      <p className="text-xs text-white/40">Free requires no checkout. Need help? <Link to="/help" className="underline">Support</Link></p>
    </div>
  );
}