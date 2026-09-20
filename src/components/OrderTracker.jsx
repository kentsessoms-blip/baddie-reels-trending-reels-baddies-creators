import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { getTier } from "@/lib/cardCatalog";
import { Loader2, Package, Truck, CheckCircle2, Clock, ExternalLink, Nfc, QrCode } from "lucide-react";

const FLOW = [
  { key: "received", label: "Received", icon: Clock },
  { key: "production", label: "In production", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

function statusToIndex(status) {
  const map = {
    new_order: 0, received: 0, design: 1, customer: 1, nfc_url: 1, production: 1,
    shipped: 2, activated: 3, delivered: 3,
  };
  return map[status] ?? 0;
}

export default function OrderTracker({ user }) {
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const list = await base44.entities.CardOrder.filter({ user_id: user.id }, "-created_date", 50);
      setOrders(list);
    } catch (e) {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user?.id) load(); }, [user?.id]);

  if (loading) {
    return <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  }

  if (!orders?.length) {
    return (
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
        <Package className="w-10 h-10 text-white/20 mx-auto" />
        <p className="text-white/50 text-sm mt-3">No orders yet.</p>
        <Link to="/order">
          <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Design your card</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((o) => {
        const tier = getTier(o.tier);
        const idx = statusToIndex(o.status);
        const isNfc = o.card_type === "nfc";
        return (
          <div key={o.id} className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {isNfc ? <Nfc className="w-4 h-4 text-fuchsia-400" /> : <QrCode className="w-4 h-4 text-cyan-400" />}
                <span className="font-semibold text-sm">{tier?.label || "Baddie Card"}</span>
                <span className="text-[11px] text-white/40 font-mono">{o.order_number}</span>
              </div>
              <span className="text-xs text-white/50">${(o.amount || 0).toFixed(2)}</span>
            </div>

            {/* Status pills */}
            <div className="flex items-center gap-1.5">
              {FLOW.map((step, i) => {
                const done = i <= idx;
                const Icon = step.icon;
                return (
                  <React.Fragment key={step.key}>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border ${
                      done ? "bg-fuchsia-500/20 border-fuchsia-500/40 text-white" : "bg-white/5 border-white/10 text-white/30"
                    }`}>
                      <Icon className="w-3 h-3" /> {step.label}
                    </div>
                    {i < FLOW.length - 1 && <div className={`h-px w-3 ${done ? "bg-fuchsia-500/40" : "bg-white/10"}`} />}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-white/10">
              <div className="text-[11px] text-white/40">
                {o.nfc_url ? <span className="font-mono break-all">{o.nfc_url}</span> : "Preparing your card URL…"}
              </div>
              {o.tracking_number && (
                <a href={`https://tools.usps.com/go/TrackConfirmAction?tLabels=${o.tracking_number}`} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="outline" className="h-7 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10 text-xs">
                    <Truck className="w-3 h-3" /> {o.tracking_number}
                  </Button>
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}