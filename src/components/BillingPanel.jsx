import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { CreditCard, Loader2 } from "lucide-react";

const PLANS = [
  { name: "Baddie Basic", monthly: ["basic_monthly", "$5/month"], yearly: ["basic_yearly", "$48/year"] },
  { name: "Baddie Pro", monthly: ["pro_monthly", "$9.99/month"], yearly: ["pro_yearly", "$95.90/year"] },
  { name: "Baddie VIP", monthly: ["vip_monthly", "$19.99/month"], yearly: ["vip_yearly", "$191.90/year"] },
];

export default function BillingPanel({ profile }) {
  const [busy, setBusy] = useState("");
  const checkout = async (sku) => {
    setBusy(sku);
    try {
      const res = await base44.functions.invoke("createCheckoutSession", { mode: "subscription", sku, origin: window.location.origin });
      if (res.data?.url) { base44.analytics.track({ eventName: "paid_upgrade_started", properties: { sku } }); window.location.href = res.data.url; }
      else throw new Error(res.data?.error || "Unable to start checkout");
    } catch (error) { toast({ title: error.message || "Unable to start checkout", variant: "destructive" }); }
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
  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <p className="text-xs uppercase tracking-widest text-white/40">Current plan</p>
        <h2 className="text-xl font-bold mt-1 capitalize">{profile.subscription_plan === "free" || !profile.subscription_plan ? "Free" : `Baddie ${profile.subscription_plan}`}</h2>
        <p className={`text-sm mt-1 ${status === "past_due" ? "text-red-300" : "text-white/50"}`}>{status === "past_due" ? "Payment failed — update your payment method." : status ? `Billing status: ${status}` : "No subscription required."}</p>
        {profile.stripe_customer_id && <Button onClick={portal} disabled={!!busy} variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10"><CreditCard className="w-4 h-4 mr-2" />Manage billing & cancellation</Button>}
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        {PLANS.map((plan) => <div key={plan.name} className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 border border-white/10"><h3 className="font-bold">{plan.name}</h3><p className="text-xs text-emerald-300 mt-1">Yearly saves 20%</p><div className="space-y-2 mt-4">{[plan.monthly, plan.yearly].map(([sku, label]) => <Button key={sku} onClick={() => checkout(sku)} disabled={!!busy} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">{busy === sku ? <Loader2 className="w-4 h-4 animate-spin" /> : label}</Button>)}</div></div>)}
      </div>
      <p className="text-xs text-white/40">Free requires no checkout. Need help? <Link to="/help" className="underline">Support</Link></p>
    </div>
  );
}