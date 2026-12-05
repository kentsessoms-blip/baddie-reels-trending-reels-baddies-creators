import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { Search, Truck, ChevronRight, ChevronLeft, Nfc, Eye } from "lucide-react";
import AdminProofViewer from "@/components/AdminProofViewer";
import FulfillmentQueue from "@/components/FulfillmentQueue";
import DigitalTapAdmin from "@/components/DigitalTapAdmin";
import AdminMemberships from "@/components/AdminMemberships";
import AdminProfiles from "@/components/AdminProfiles";
import AdminBaddieLinks from "@/components/AdminBaddieLinks";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminVerification from "@/components/admin/AdminVerification";
import AdminSupport from "@/components/admin/AdminSupport";
import AdminModeration from "@/components/admin/AdminModeration";
import AdminNfcRegistry from "@/components/admin/AdminNfcRegistry";
import AdminProvisionCard from "@/components/admin/AdminProvisionCard";
import AdminNfcBulkCreate from "@/components/admin/AdminNfcBulkCreate";
import CardProvisioningOutput from "@/components/admin/CardProvisioningOutput";
import AdminAuditLog from "@/components/admin/AdminAuditLog";
import { LazyAdminAnalytics, ChartSuspense } from "@/components/charts/lazyCharts";
import AdminShorts from "@/components/admin/AdminShorts";
import AdminVibesTrial from "@/components/admin/AdminVibesTrial";
import AdminBaddieAi from "@/components/admin/AdminBaddieAi";
import AdminTapOrders from "@/components/admin/AdminTapOrders";
import AdminShowcase from "@/components/admin/AdminShowcase";
import AdminWalletTest from "@/components/admin/AdminWalletTest";
import AdminGoogleWalletTest from "@/components/admin/AdminGoogleWalletTest";
import AdminStripeTips from "@/components/admin/AdminStripeTips";
import { getTemplate } from "@/lib/cardCatalog";

const STATUSES = [
  { id: "new_order", label: "New", color: "bg-sky-500/20 text-sky-300 border-sky-500/30" },
  { id: "design", label: "Design", color: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  { id: "customer", label: "Customer", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { id: "nfc_url", label: "NFC URL", color: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30" },
  { id: "production", label: "Production", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { id: "shipped", label: "Shipped", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
  { id: "activated", label: "Activated", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
];
const statusMap = Object.fromEntries(STATUSES.map(s => [s.id, s]));

const TABS = [
  "users", "verification", "showcase", "support", "moderation", "nfc", "provision", "nfc-bulk",
  "tap-orders", "orders", "fulfillment", "digital-tap", "memberships", "profiles", "baddielinks",
  "wallet-test", "google-wallet", "analytics", "audit", "baddie-ai", "shorts", "vibes-trial",
  "stripe-tips",
];
const TAB_LABELS = {
  users: "Users", verification: "Verification", showcase: "Discovery", support: "Support",
  moderation: "Reports", nfc: "NFC Registry", provision: "Provision Card", "nfc-bulk": "Create Products",
  "tap-orders": "Tap Orders", orders: "All Card Orders", fulfillment: "Fulfillment", "digital-tap": "Digital Tap",
  memberships: "Memberships", profiles: "Profiles", baddielinks: "BaddieLinks", "wallet-test": "Wallet Test",
  "google-wallet": "Google Wallet", analytics: "Analytics", audit: "Audit Log", "baddie-ai": "Baddie AI",
  shorts: "Baddie Reels", "vibes-trial": "Vibes Trial", "stripe-tips": "Creator Tips",
};

export default function AdminToolsPage() {
  const [view, setView] = useState("users");
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [proofOrder, setProofOrder] = useState(null);
  const [provisionResult, setProvisionResult] = useState(null);

  useEffect(() => {
    base44.entities.CardOrder.filter({}, { sort: "-created_date", limit: 200 }).then(p => setOrders(p.items || [])).catch(() => setOrders([]));
  }, []);

  const reload = async () => { const p = await base44.entities.CardOrder.filter({}, { sort: "-created_date", limit: 200 }); setOrders(p.items || []); };
  const changeStatus = async (o, dir) => { const idx = STATUSES.findIndex(s => s.id === o.status); const next = STATUSES[Math.min(Math.max(idx + dir, 0), STATUSES.length - 1)]; if (next.id === o.status) return; try { await base44.entities.CardOrder.update(o.id, { status: next.id }); await reload(); } catch { toast({ title: "Update failed", variant: "destructive" }); } };
  const setStatus = async (o, sid) => { try { await base44.entities.CardOrder.update(o.id, { status: sid }); await reload(); } catch { toast({ title: "Update failed", variant: "destructive" }); } };
  const createCard = async (o) => { try { const { data } = await base44.functions.invoke("provisionBaddieLink", { order_id: o.id, nickname: "@" + o.handle }); await reload(); setProvisionResult(data); } catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); } };
  const startEdit = (o) => { setEditing(o.id); setEditForm({ shipping_name: o.shipping_name || "", shipping_address: o.shipping_address || "", tracking_number: o.tracking_number || "", notes: o.notes || "" }); };
  const saveEdit = async (o) => { try { await base44.entities.CardOrder.update(o.id, editForm); await reload(); setEditing(null); toast({ title: "Order updated" }); } catch { toast({ title: "Update failed", variant: "destructive" }); } };

  const filtered = orders.filter(o => { const q = search.toLowerCase(); const matches = !q || o.customer_name?.toLowerCase().includes(q) || o.handle?.toLowerCase().includes(q) || o.email?.toLowerCase().includes(q) || o.order_number?.toLowerCase().includes(q); const stat = filter === "all" || o.status === filter; return matches && stat; });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">More Tools</h1>
        <p className="text-sm text-white/50 mt-1">All other admin panels — users, NFC, fulfillment, AI, analytics, and more.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {TABS.map(t => <button key={t} onClick={() => setView(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${view === t ? "bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white border border-white/10"}`}>{TAB_LABELS[t]}</button>)}
      </div>
      {view === "users" && <AdminUsers />}
      {view === "verification" && <AdminVerification />}
      {view === "showcase" && <AdminShowcase />}
      {view === "support" && <AdminSupport />}
      {view === "moderation" && <AdminModeration />}
      {view === "nfc" && <AdminNfcRegistry />}
      {view === "provision" && <AdminProvisionCard />}
      {view === "nfc-bulk" && <AdminNfcBulkCreate />}
      {view === "tap-orders" && <AdminTapOrders />}
      {view === "analytics" && <ChartSuspense><LazyAdminAnalytics /></ChartSuspense>}
      {view === "audit" && <AdminAuditLog />}
      {view === "shorts" && <AdminShorts />}
      {view === "vibes-trial" && <AdminVibesTrial />}
      {view === "stripe-tips" && <AdminStripeTips />}
      {view === "baddie-ai" && <AdminBaddieAi />}
      {view === "fulfillment" && <FulfillmentQueue orders={orders} onReload={reload} />}
      {view === "digital-tap" && <DigitalTapAdmin />}
      {view === "memberships" && <AdminMemberships />}
      {view === "profiles" && <AdminProfiles />}
      {view === "baddielinks" && <AdminBaddieLinks />}
      {view === "wallet-test" && <AdminWalletTest />}
      {view === "google-wallet" && <AdminGoogleWalletTest />}
      {view === "orders" && <>
        {provisionResult && <div className="mb-4"><CardProvisioningOutput result={provisionResult} onClose={() => setProvisionResult(null)} /></div>}
        <div className="relative mb-4 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, handle, email, order #" className="pl-9 bg-white/5 border-white/10" /></div>
        <div className="flex flex-wrap gap-2 mb-4">{STATUSES.map(s => <button key={s.id} onClick={() => setFilter(filter === s.id ? "all" : s.id)} className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${filter === s.id ? s.color : "border-white/10 bg-white/5 text-white/50"}`}>{s.label} ({orders.filter(o => o.status === s.id).length})</button>)}</div>
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase"><tr><th className="text-left px-4 py-3">Order</th><th className="text-left px-4 py-3">Customer</th><th className="text-left px-4 py-3">Status</th><th className="text-left px-4 py-3">Shipping</th><th className="text-right px-4 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(o => { const st = statusMap[o.status] || STATUSES[0]; const design = getTemplate(o.card_design); return (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><p className="font-mono text-xs text-white/70">{o.order_number || o.id.slice(0, 8)}</p><p className="text-[10px] text-white/30">{new Date(o.created_date).toLocaleDateString()}</p></td>
                  <td className="px-4 py-3"><p className="font-medium">{o.customer_name}</p><p className="text-xs text-fuchsia-400">@{o.handle}</p><p className="text-[10px] text-white/40">{o.email}</p></td>
                  <td className="px-4 py-3"><div className="flex items-center gap-1"><button onClick={() => changeStatus(o, -1)} className="p-1 hover:bg-white/10 text-white/40"><ChevronLeft className="h-3.5 w-3.5" /></button><span className={`px-2 py-1 rounded border text-[11px] ${st.color}`}>{st.label}</span><button onClick={() => changeStatus(o, 1)} className="p-1 hover:bg-white/10 text-white/40"><ChevronRight className="h-3.5 w-3.5" /></button></div></td>
                  <td className="px-4 py-3">{editing === o.id ? <div className="space-y-1.5 w-48"><Input value={editForm.shipping_name} onChange={e => setEditForm({ ...editForm, shipping_name: e.target.value })} placeholder="Ship to" className="bg-white/5 border-white/10 h-8 text-xs" /><Textarea value={editForm.shipping_address} onChange={e => setEditForm({ ...editForm, shipping_address: e.target.value })} placeholder="Address" className="bg-white/5 border-white/10 text-xs min-h-[36px]" /><Input value={editForm.tracking_number} onChange={e => setEditForm({ ...editForm, tracking_number: e.target.value })} placeholder="Tracking #" className="bg-white/5 border-white/10 h-8 text-xs" /><div className="flex gap-1.5"><Button size="sm" onClick={() => saveEdit(o)} className="h-7 text-xs bg-fuchsia-500">Save</Button><Button size="sm" variant="ghost" onClick={() => setEditing(null)} className="h-7 text-xs">Cancel</Button></div></div> : <button onClick={() => startEdit(o)} className="text-left text-xs text-white/50 hover:text-white"><p className="text-white/70">{o.shipping_name || "+ Add shipping"}</p><p className="text-[10px] text-white/40">{o.shipping_address}</p>{o.tracking_number && <p className="text-[10px] text-cyan-400 flex items-center gap-1"><Truck className="h-2.5 w-2.5" /> {o.tracking_number}</p>}</button>}</td>
                  <td className="px-4 py-3 text-right"><p className="text-xs text-white/60">${(o.amount || 0).toFixed(2)}</p>{o.nfc_url ? <p className="mt-1 font-mono text-[10px] text-fuchsia-400">/t/{o.nfc_url.split("/t/")[1]}</p> : <button onClick={() => createCard(o)} className="mt-1 text-[10px] text-white/50 hover:text-fuchsia-400"><Nfc className="inline h-3 w-3" /> Create card</button>}<button onClick={() => setProofOrder(o)} className="mt-1 ml-2 text-[10px] text-white/50 hover:text-fuchsia-400"><Eye className="inline h-3 w-3" /> Proof</button></td>
                </tr> ); })}
              {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-white/40">No orders found.</td></tr>}
            </tbody>
          </table>
        </div>
      </>}
      {proofOrder && <AdminProofViewer order={proofOrder} onClose={() => setProofOrder(null)} />}
    </div>
  );
}