import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock3, XCircle, Loader2, ArrowRight } from "lucide-react";
import { TRIAL_KEYCHAIN_INSERT, TRIAL_DISCLOSURE } from "@/lib/premiumTrialCopy";

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const [order, setOrder] = useState(null);
  const [profile, setProfile] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    let attempts = 0;
    const check = async () => {
      const me = await base44.auth.me();
      let [orders, profiles] = await Promise.all([
        base44.entities.CardOrder.filter({ stripe_session_id: sessionId, user_id: me.id }),
        base44.entities.BaddieProfile.filter({ created_by_id: me.id }),
      ]);
      if (!active) return;
      // Tap product orders: the return URL is never proof of payment, so ask the
      // server to verify the session with Stripe (test mode) and settle the order.
      if (orders[0]?.product && orders[0].product !== "legacy_card" && orders[0].payment_status === "pending") {
        await base44.functions.invoke("confirmTapOrder", { order_id: orders[0].id }).catch(() => null);
        if (!active) return;
        orders = (await base44.entities.CardOrder.filter({ stripe_session_id: sessionId, user_id: me.id })) || [];
        if (!active) return;
      }
      setOrder(orders[0] || null);
      setProfile(profiles[0] || null);
      attempts += 1;
      if (orders[0]?.payment_status === "pending" && attempts < 15) setTimeout(check, 2000);
      else setChecking(false);
    };
    check().catch(() => setChecking(false));
    return () => { active = false; };
  }, [sessionId]);

  const paid = order?.payment_status === "paid";
  const failed = ["failed", "expired", "refunded"].includes(order?.payment_status);
  const Icon = paid ? CheckCircle2 : failed ? XCircle : Clock3;
  return (
    <div className="min-h-screen bg-[#0b0b12] text-white grid place-items-center px-6">
      <div className="w-full max-w-md text-center">
        <div className={`w-20 h-20 rounded-full grid place-items-center mx-auto ring-4 ${paid ? "bg-gradient-to-br from-fuchsia-500 to-pink-500 ring-fuchsia-500/20" : failed ? "bg-red-500/20 ring-red-500/10" : "bg-amber-500/20 ring-amber-500/10"}`}><Icon className="w-10 h-10" /></div>
        <h1 className="mt-6 text-3xl font-black">{paid ? "Payment verified" : failed ? "Payment not completed" : "Confirming payment"}</h1>
        <p className="mt-3 text-white/60">{paid ? "Your order is verified and will enter sandbox fulfillment after every proof, address, and card-code check passes." : failed ? "Your order was not paid. No fulfillment will be submitted." : "Stripe is confirming your payment. This page does not treat the browser redirect as proof of payment."}</p>
        {checking && <Loader2 className="w-6 h-6 animate-spin mx-auto mt-6 text-fuchsia-400" />}
        <div className="mt-8 space-y-3">
          {paid && profile && <Link to={`/${profile.username}`}><Button className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">View my profile <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>}
          {failed && <Link to="/order"><Button className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Return to checkout</Button></Link>}
          <Link to="/dashboard"><Button variant="outline" className="w-full rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">Go to dashboard</Button></Link>
        </div>
        {paid && (
          <div className="mt-6 rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 p-4 text-left">
            <p className="text-[10px] uppercase tracking-widest text-fuchsia-200/80">Keychain insert copy</p>
            <p className="mt-1.5 text-lg font-black leading-tight">{TRIAL_KEYCHAIN_INSERT}</p>
            <p className="mt-2 text-xs text-white/60 leading-relaxed">{TRIAL_DISCLOSURE}</p>
          </div>
        )}
        <p className="mt-6 text-xs text-white/30">Order ref: {order?.order_number || sessionId.slice(0, 20) || "—"}</p>
      </div>
    </div>
  );
}