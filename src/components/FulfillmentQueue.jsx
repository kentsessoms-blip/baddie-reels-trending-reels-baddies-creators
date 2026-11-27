import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { Download, Truck, AlertCircle } from "lucide-react";

const FLOW_STATUSES = [
  { id: "eligible", label: "Eligible", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  { id: "customize", label: "Customize", color: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  { id: "review", label: "Review", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { id: "shipping", label: "Shipping", color: "bg-sky-500/20 text-sky-300 border-sky-500/30" },
  { id: "submitted", label: "Submitted", color: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30" },
  { id: "production", label: "In Production", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { id: "shipped", label: "Shipped", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
  { id: "delivered", label: "Delivered", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  { id: "exception", label: "Exception", color: "bg-red-500/20 text-red-300 border-red-500/30" },
];
const statusMap = Object.fromEntries(FLOW_STATUSES.map(s => [s.id, s]));

export default function FulfillmentQueue({ orders, onReload }) {
  const [expanded, setExpanded] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [busy, setBusy] = useState("");

  const queueOrders = orders.filter(o => o.included_benefit || o.order_flow_status);

  const exportCsv = () => {
    const headers = ["Order #", "Customer", "Handle", "Email", "Card Code", "NFC URL", "Design", "Shipping Name", "Shipping Address", "City", "Postcode", "Country", "Tracking", "Carrier", "Flow Status", "Payment", "Included", "Prepaid Months", "Eligibility Evidence", "Payment Evidence", "Created", "Approved At", "Tracking Entered"];
    const rows = queueOrders.map(o => [
      o.order_number || "", o.customer_name || "", o.handle || "", o.email || "",
      o.card_code || "", o.nfc_url || "", o.card_design || "",
      o.shipping_name || "", `${o.shipping_address_line1 || ""} ${o.shipping_address_line2 || ""}`.trim(),
      o.shipping_city || "", o.shipping_postcode || "", o.shipping_country_code || "",
      o.tracking_number || "", o.carrier || "", o.order_flow_status || "",
      o.payment_status || "", o.included_benefit ? "Yes" : "No", o.prepaid_term_months || "",
      o.eligibility_evidence || "", o.payment_evidence || "",
      new Date(o.created_date).toISOString(), o.approved_at || "", o.tracking_entered_at || ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fulfillment-queue-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startEdit = (order) => {
    setExpanded(expanded === order.id ? null : order.id);
    setEditForm({
      tracking_number: order.tracking_number || "",
      carrier: order.carrier || "",
      order_flow_status: order.order_flow_status || "submitted",
      exception_detail: order.exception_detail || ""
    });
  };

  const saveEdit = async (order) => {
    setBusy(order.id);
    try {
      const res = await base44.functions.invoke("updateOrderTracking", {
        order_id: order.id,
        tracking_number: editForm.tracking_number,
        carrier: editForm.carrier,
        order_flow_status: editForm.order_flow_status,
        exception_detail: editForm.exception_detail
      });
      if (res.data?.error) throw new Error(res.data.error);
      await onReload();
      setExpanded(null);
      toast({ title: "Order updated" });
    } catch (e) { toast({ title: e.message || "Update failed", variant: "destructive" }); }
    setBusy("");
  };

  // One editor, rendered in the expanded table row on desktop and inside the
  // stacked card on phones, so both views stay in step.
  const renderEditor = (o) => (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Eligibility Evidence</p>
          <pre className="text-[10px] text-white/60 bg-black/30 rounded p-2 overflow-x-auto max-h-32 whitespace-pre-wrap break-all">{o.eligibility_evidence || "N/A"}</pre>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Payment Evidence</p>
          <pre className="text-[10px] text-white/60 bg-black/30 rounded p-2 overflow-x-auto max-h-32 whitespace-pre-wrap break-all">{o.payment_evidence || "N/A"}</pre>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Proof & Artwork</p>
          <p className="text-[10px] text-white/50">Approved: {o.approval_status === "approved" ? "✓" : "—"} | Front: {o.production_assets_front ? "✓" : "—"} | Back: {o.production_assets_back ? "✓" : "—"}</p>
        </div>
      </div>
      <div className="space-y-2">
        <div>
          <Label className="text-xs">Tracking Number</Label>
          <Input value={editForm.tracking_number} onChange={e => setEditForm({ ...editForm, tracking_number: e.target.value })} className="bg-white/5 border-white/10 mt-1 h-8 text-xs" placeholder="9400111899223..." />
        </div>
        <div>
          <Label className="text-xs">Carrier</Label>
          <Input value={editForm.carrier} onChange={e => setEditForm({ ...editForm, carrier: e.target.value })} className="bg-white/5 border-white/10 mt-1 h-8 text-xs" placeholder="USPS, UPS, FedEx" />
        </div>
        <div>
          <Label className="text-xs">Status</Label>
          <select value={editForm.order_flow_status} onChange={e => setEditForm({ ...editForm, order_flow_status: e.target.value })} className="mt-1 w-full bg-white/5 border border-white/10 rounded h-8 text-xs text-white px-2">
            {FLOW_STATUSES.map(s => <option key={s.id} value={s.id} className="bg-[#1a1a24]">{s.label}</option>)}
          </select>
        </div>
        {editForm.order_flow_status === "exception" && (
          <div>
            <Label className="text-xs">Exception Detail</Label>
            <Input value={editForm.exception_detail} onChange={e => setEditForm({ ...editForm, exception_detail: e.target.value })} className="bg-white/5 border-white/10 mt-1 h-8 text-xs" placeholder="Describe the issue" />
          </div>
        )}
        <Button onClick={() => saveEdit(o)} disabled={busy === o.id} size="sm" className="rounded-xl bg-fuchsia-500 mt-2">
          {busy === o.id ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );

  if (queueOrders.length === 0) {
    return <div className="p-8 text-center text-white/40 text-sm">No orders in the fulfillment queue yet.</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm text-white/50">{queueOrders.length} order(s) in queue</p>
        <Button onClick={exportCsv} variant="outline" size="sm" className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
          <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
        </Button>
      </div>
      <div className="hidden rounded-2xl border border-white/10 overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Order</th>
                <th className="text-left px-4 py-3 font-medium">Customer</th>
                <th className="text-left px-4 py-3 font-medium">Card Code / URL</th>
                <th className="text-left px-4 py-3 font-medium">Shipping</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Tracking</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {queueOrders.map(o => {
                const st = statusMap[o.order_flow_status] || FLOW_STATUSES[0];
                const isExp = expanded === o.id;
                return (
                  <React.Fragment key={o.id}>
                    <tr className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 align-top">
                        <p className="font-mono text-xs text-white/70">{o.order_number || o.id.slice(0, 8)}</p>
                        <p className="text-[10px] text-white/30">{new Date(o.created_date).toLocaleDateString()}</p>
                        {o.included_benefit && <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">INCLUDED</span>}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="font-medium">{o.customer_name}</p>
                        <p className="text-xs text-fuchsia-400">@{o.handle}</p>
                        <p className="text-[10px] text-white/40">{o.email}</p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {o.card_code ? <p className="font-mono text-xs text-fuchsia-400">baddie.cards/t/{o.card_code}</p> : <p className="text-xs text-white/30">Not set</p>}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-white/60">
                        {o.shipping_name ? (<>
                          <p>{o.shipping_name}</p>
                          <p className="text-[10px] text-white/40">{o.shipping_address_line1}, {o.shipping_city}, {o.shipping_postcode}</p>
                        </>) : <span className="text-white/30">Not provided</span>}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3 align-top text-xs">
                        {o.tracking_number ? <span className="text-cyan-400 flex items-center gap-1"><Truck className="w-3 h-3" /> {o.tracking_number}</span> : <span className="text-white/30">—</span>}
                      </td>
                      <td className="px-4 py-3 align-top text-right">
                        <button onClick={() => startEdit(o)} className="text-xs text-white/50 hover:text-fuchsia-400">{isExp ? "Collapse" : "Manage"}</button>
                      </td>
                    </tr>
                    {isExp && (
                      <tr className="bg-white/[0.02]">
                        <td colSpan={7} className="px-4 py-4">
                          {renderEditor(o)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stacked cards below md; the table above is untouched from md up. */}
      <div className="space-y-3 md:hidden">
        {queueOrders.map(o => {
          const st = statusMap[o.order_flow_status] || FLOW_STATUSES[0];
          const isExp = expanded === o.id;
          return (
            <div key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-white/70">{o.order_number || o.id.slice(0, 8)}</p>
                  <p className="mt-0.5 font-medium">{o.customer_name}</p>
                  <p className="text-sm text-fuchsia-400">@{o.handle}</p>
                </div>
                <span className={`shrink-0 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${st.color}`}>{st.label}</span>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-white/45">Email</dt><dd className="truncate text-white/80">{o.email}</dd></div>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-white/45">Card</dt><dd className="text-right font-mono text-xs text-fuchsia-400">{o.card_code ? `baddie.cards/t/${o.card_code}` : "Not set"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-white/45">Shipping</dt><dd className="text-right text-white/70">{o.shipping_name ? `${o.shipping_name}, ${o.shipping_address_line1}, ${o.shipping_city} ${o.shipping_postcode}` : "Not provided"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-white/45">Tracking</dt><dd className="text-cyan-400">{o.tracking_number || "—"}</dd></div>
              </dl>
              <button onClick={() => startEdit(o)} className="mt-3 min-h-[44px] w-full rounded-xl border border-white/15 text-sm text-white/70 hover:text-white">
                {isExp ? "Collapse" : "Manage"}
              </button>
              {isExp && <div className="mt-3 border-t border-white/10 pt-3">{renderEditor(o)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}