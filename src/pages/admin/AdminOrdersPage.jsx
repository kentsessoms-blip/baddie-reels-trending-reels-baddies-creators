import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, RefreshCw, Package, RotateCcw } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setOrders(null);
    try {
      const page = await base44.entities.CardOrder.filter({}, { sort: "-created_date", limit: 500 });
      setOrders(page.items || []);
    } catch { setOrders([]); }
  };
  useEffect(() => { load(); }, []);

  const totalThisMonth = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return (orders || []).filter(o => o.payment_status === "paid" && new Date(o.created_date) >= start).reduce((s, o) => s + (o.amount || 0), 0);
  }, [orders]);

  const update = async (order, patch, msg) => {
    setBusyId(order.id);
    try { await base44.entities.CardOrder.update(order.id, patch); toast({ title: msg }); await load(); }
    catch { toast({ title: "Update failed", variant: "destructive" }); }
    setBusyId(null);
  };

  const fulfillmentLabel = (order) => {
    const status = order.fulfillment_state || order.status || "new_order";
    return status === "new_order" || status === "paid" ? "New" : status.replace(/_/g, " ");
  };

  if (orders === null) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Store Orders</h1>
          <p className="text-sm text-white/50 mt-1">{orders.length} orders · total sales this month: <span className="text-fuchsia-400 font-bold">${totalThisMonth.toFixed(2)}</span></p>
        </div>
        <button onClick={load} className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-semibold text-white/75"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Product</th>
                <th className="text-left px-4 py-3 font-medium">Buyer</th>
                <th className="text-left px-4 py-3 font-medium">Seller / Handle</th>
                <th className="text-right px-4 py-3 font-medium">Amount</th>
                <th className="text-left px-4 py-3 font-medium">Payment</th>
                <th className="text-left px-4 py-3 font-medium">Fulfillment</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><p className="font-medium">{o.product || "card"}</p><p className="text-[10px] text-white/30">{new Date(o.created_date).toLocaleDateString()}</p></td>
                  <td className="px-4 py-3"><p className="font-medium">{o.customer_name || "—"}</p><p className="text-[10px] text-white/40">{o.email}</p></td>
                  <td className="px-4 py-3 text-fuchsia-400">@{o.handle || "—"}</td>
                  <td className="px-4 py-3 text-right">${(o.amount || 0).toFixed(2)}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-[11px] ${o.payment_status === "paid" ? "bg-emerald-500/20 text-emerald-300" : o.payment_status === "refunded" ? "bg-violet-500/20 text-violet-300" : "bg-amber-500/20 text-amber-300"}`}>{o.payment_status || "pending"}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-[11px] ${o.fulfillment_state === "shipped" || o.fulfillment_state === "delivered" || o.status === "shipped" ? "bg-cyan-500/20 text-cyan-300" : "bg-white/5 text-white/50"}`}>{fulfillmentLabel(o)}</span></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => update(o, { fulfillment_state: o.fulfillment_state === "shipped" || o.fulfillment_state === "delivered" ? "paid" : "shipped", status: o.fulfillment_state === "shipped" || o.fulfillment_state === "delivered" ? "production" : "shipped" }, o.fulfillment_state === "shipped" || o.fulfillment_state === "delivered" ? "Marked as new" : "Marked as shipped")} disabled={busyId === o.id} className="text-xs text-cyan-400 hover:text-cyan-300 mr-3 disabled:opacity-50"><Package className="inline h-3 w-3" /> {o.fulfillment_state === "shipped" || o.fulfillment_state === "delivered" ? "Mark new" : "Mark shipped"}</button>
                    <button onClick={() => update(o, { payment_status: "refunded" }, "Marked refunded")} disabled={busyId === o.id || o.payment_status === "refunded"} className="text-xs text-violet-400 hover:text-violet-300 disabled:opacity-50"><RotateCcw className="inline h-3 w-3" /> Refund</button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-white/40">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="md:hidden divide-y divide-white/5">
          {orders.map(o => (
            <div key={o.id} className="p-4 space-y-2">
              <div className="flex justify-between"><span className="font-medium">{o.product || "card"}</span><span>${(o.amount || 0).toFixed(2)}</span></div>
              <p className="text-xs text-white/50">{o.customer_name} · @{o.handle || "—"}</p>
              <div className="flex gap-2 text-[11px]">
                <span className={`px-2 py-0.5 rounded ${o.payment_status === "paid" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>{o.payment_status}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-white/50 capitalize">{fulfillmentLabel(o)}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => update(o, { fulfillment_state: o.fulfillment_state === "shipped" ? "paid" : "shipped", status: o.fulfillment_state === "shipped" ? "new_order" : "shipped" }, o.fulfillment_state === "shipped" ? "Marked as new" : "Marked as shipped")} className="text-xs text-cyan-400">{o.fulfillment_state === "shipped" ? "Mark new" : "Mark shipped"}</button>
                <button onClick={() => update(o, { payment_status: "refunded" }, "Refunded")} className="text-xs text-violet-400">Refund</button>
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="p-8 text-center text-white/40 text-sm">No orders yet.</p>}
        </div>
      </div>
    </div>
  );
}