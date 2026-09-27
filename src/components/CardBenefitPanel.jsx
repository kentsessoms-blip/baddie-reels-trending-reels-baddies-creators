import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Check, Gift, ArrowRight, Truck, Package, AlertCircle, Clock } from "lucide-react";

const FLOW_STEPS = [
  { id: "eligible", label: "Eligible" },
  { id: "customize", label: "Customize Card" },
  { id: "review", label: "Review & Approve" },
  { id: "shipping", label: "Shipping Details" },
  { id: "submitted", label: "Order Submitted" },
  { id: "production", label: "In Production" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
];

export default function CardBenefitPanel({ profile, user }) {
  const [loading, setLoading] = useState(true);
  const [eligibility, setEligibility] = useState(null);
  const [order, setOrder] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      setLoading(true);
      try {
        const res = await base44.functions.invoke("checkCardBenefitEligibility", {});
        setEligibility(res.data);
        if (res.data?.existingOrder) setOrder(res.data.existingOrder);
      } catch {
        setEligibility({ eligible: false, reason: "Unable to verify eligibility.", code: "error" });
      }
      setLoading(false);
    })();
  }, [profile]);

  const claim = async () => {
    setClaiming(true);
    try {
      const res = await base44.functions.invoke("claimIncludedCard", {});
      if (res.data?.order) { setOrder(res.data.order); toast({ title: "Your included card has been claimed!" }); }
      else if (res.data?.error) toast({ title: res.data.error, variant: "destructive" });
    } catch { toast({ title: "Unable to claim card", variant: "destructive" }); }
    setClaiming(false);
  };

  const submitOrder = async () => {
    setSubmitting(true);
    try {
      const res = await base44.functions.invoke("submitIncludedCardOrder", { order_id: order.id });
      if (res.data?.order) { setOrder(res.data.order); toast({ title: "Order submitted for fulfillment!" }); }
      else if (res.data?.error) toast({ title: res.data.error, variant: "destructive" });
    } catch { toast({ title: "Unable to submit order", variant: "destructive" }); }
    setSubmitting(false);
  };

  if (loading) return <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>;

  // Keep existing order tracking available while new hardware claims are paused.
  if (!order) return null;

  // Not eligible
  if (!eligibility?.eligible && !order) {
    return (
      <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/10 to-purple-700/5 border border-white/10">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-bold text-sm">Included Tap Tag Card</h3>
            <p className="text-xs text-white/50 mt-1">{eligibility?.reason || "You are not eligible for an included card at this time."}</p>
            <p className="text-xs text-white/40 mt-2">Qualifying: VIP plan prepaid annually (≥$10/mo, ≥6 months). You can still order a card separately:</p>
            <Link to="/order" className="inline-block mt-3">
              <Button size="sm" className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Order a Card <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Eligible but not claimed
  if (eligibility?.eligible && !order) {
    return (
      <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 border border-fuchsia-500/30">
        <div className="flex items-start gap-3">
          <Gift className="w-5 h-5 text-fuchsia-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h3 className="font-bold text-sm">You've earned a free Tap Tag card!</h3>
            <p className="text-xs text-white/50 mt-1">Your {eligibility.plan?.toUpperCase()} plan (prepaid {eligibility.prepaidMonths} months) includes one physical NFC card.</p>
            <p className="text-xs text-white/40 mt-2">Estimated delivery: about 1 week after proof approval. This is an estimate, not a guarantee.</p>
            <Button onClick={claim} disabled={claiming} size="sm" className="mt-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {claiming ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Claim My Free Card <ArrowRight className="w-3.5 h-3.5 ml-1" /></>}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Claimed — show checklist
  const currentStep = FLOW_STEPS.findIndex(s => s.id === order?.order_flow_status);
  const isException = order?.order_flow_status === "exception";
  const canSubmit = ["customize", "review", "shipping"].includes(order?.order_flow_status);

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/10 to-purple-700/5 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm flex items-center gap-2"><Gift className="w-4 h-4 text-fuchsia-400" /> Included Tap Tag Card</h3>
        {order?.card_code && <span className="text-xs font-mono text-fuchsia-400">baddie.cards/t/{order.card_code}</span>}
      </div>

      {isException && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {order.exception_detail || "There was an issue with your order."}
        </div>
      )}

      <div className="space-y-1.5">
        {FLOW_STEPS.map((step, idx) => {
          const done = idx < currentStep || order?.order_flow_status === "delivered";
          const current = idx === currentStep && !isException;
          return (
            <div key={step.id} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs ${current ? "bg-fuchsia-500/15 border border-fuchsia-500/30" : done ? "text-white/40" : "text-white/30"}`}>
              <div className={`w-5 h-5 rounded-full grid place-items-center shrink-0 ${done ? "bg-emerald-500/20 text-emerald-400" : current ? "bg-fuchsia-500/20 text-fuchsia-400" : "bg-white/5 text-white/30"}`}>
                {done ? <Check className="w-3 h-3" /> : <span className="text-[9px]">{idx + 1}</span>}
              </div>
              <span className={done ? "line-through" : ""}>{step.label}</span>
              {current && step.id === "customize" && (
                <Link to={`/order?included=${order.id}`} className="ml-auto text-fuchsia-400 hover:underline">Start →</Link>
              )}
              {current && canSubmit && step.id === "shipping" && (
                <button onClick={submitOrder} disabled={submitting} className="ml-auto text-fuchsia-400 hover:underline">
                  {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Submit →"}
                </button>
              )}
              {current && step.id === "shipped" && order?.tracking_number && (
                <span className="ml-auto text-cyan-400 text-[10px]">{order.tracking_number}</span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-white/30 mt-4 flex items-center gap-1">
        <Clock className="w-3 h-3" /> Estimated delivery: about 1 week after proof approval. This is an estimate, not a guarantee.
      </p>
    </div>
  );
}