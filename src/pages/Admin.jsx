import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Search, Truck, ChevronRight, ChevronLeft, ExternalLink, ShieldCheck, Nfc, Eye, Users } from "lucide-react";
import AdminProofViewer from "@/components/AdminProofViewer";
import FulfillmentQueue from "@/components/FulfillmentQueue";
import DigitalTapAdmin from "@/components/DigitalTapAdmin";
import AdminMemberships from "@/components/AdminMemberships";
import AdminProfiles from "@/components/AdminProfiles";
import AdminBaddieLinks from '@/components/AdminBaddieLinks';
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminVerification from '@/components/admin/AdminVerification';
import AdminSupport from '@/components/admin/AdminSupport';
import AdminModeration from '@/components/admin/AdminModeration';
import AdminNfcRegistry from '@/components/admin/AdminNfcRegistry';
import AdminProvisionCard from '@/components/admin/AdminProvisionCard';
import AdminNfcBulkCreate from '@/components/admin/AdminNfcBulkCreate';
import CardProvisioningOutput from '@/components/admin/CardProvisioningOutput';
import AdminAuditLog from '@/components/admin/AdminAuditLog';
import { LazyAdminAnalytics, ChartSuspense } from '@/components/charts/lazyCharts';
import AdminShorts from '@/components/admin/AdminShorts';
import AdminVibesTrial from '@/components/admin/AdminVibesTrial';
import AdminBaddieAi from '@/components/admin/AdminBaddieAi';
import AdminTapOrders from '@/components/admin/AdminTapOrders';
import AdminShowcase from '@/components/admin/AdminShowcase';
import AdminWalletTest from '@/components/admin/AdminWalletTest';
import AdminGoogleWalletTest from '@/components/admin/AdminGoogleWalletTest';
import { getTemplate } from "@/lib/cardCatalog";

const STATUSES = [
  { id: "new_order", label: "New Order", color: "bg-sky-500/20 text-sky-300 border-sky-500/30" },
  { id: "design", label: "Design", color: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  { id: "customer", label: "Customer", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { id: "nfc_url", label: "NFC URL", color: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30" },
  { id: "production", label: "Production", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { id: "shipped", label: "Shipped", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
  { id: "activated", label: "Activated", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
];
const statusMap = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export default function Admin() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [proofOrder, setProofOrder] = useState(null);
  const [view, setView] = useState(() => new URLSearchParams(window.location.search).get("tab") || "dashboard");
  const [memberCount, setMemberCount] = useState(null);
  const [provisionResult, setProvisionResult] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        if (me.role !== "admin") {
          setLoading(false);
          return;
        }
        const list = await base44.entities.CardOrder.list("-created_date", 200);
        setOrders(list);
        base44.functions.invoke("getMemberCount", {})
          .then((res) => setMemberCount(res.data?.available ? res.data.total : "Unavailable"))
          .catch(() => setMemberCount("Unavailable"));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const reload = async () => {
    const list = await base44.entities.CardOrder.list("-created_date", 200);
    setOrders(list);
  };

  const changeStatus = async (order, dir) => {
    const idx = STATUSES.findIndex((s) => s.id === order.status);
    const next = STATUSES[Math.min(Math.max(idx + dir, 0), STATUSES.length - 1)];
    if (next.id === order.status) return;
    try {
      await base44.entities.CardOrder.update(order.id, { status: next.id });
      await reload();
    } catch (e) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const setStatus = async (order, statusId) => {
    try {
      await base44.entities.CardOrder.update(order.id, { status: statusId });
      await reload();
    } catch (e) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const createCard = async (o) => {
    try {
      const { data } = await base44.functions.invoke('provisionBaddieLink', { order_id: o.id, nickname: '@' + o.handle });
      await reload();
      setProvisionResult(data);
    } catch (e) { toast({ title: e.response?.data?.error || 'Failed to provision BaddieLink', variant: 'destructive' }); }
  };

  const startEdit = (order) => {
    setEditing(order.id);
    setEditForm({
      shipping_name: order.shipping_name || "",
      shipping_address: order.shipping_address || "",
      tracking_number: order.tracking_number || "",
      notes: order.notes || "",
    });
  };

  const saveEdit = async (order) => {
    try {
      await base44.entities.CardOrder.update(order.id, editForm);
      await reload();
      setEditing(null);
      toast({ title: "Order updated" });
    } catch (e) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white text-center px-6">
        <div>
          <ShieldCheck className="w-12 h-12 text-white/30 mx-auto" />
          <h1 className="mt-4 text-xl font-bold">Admins only</h1>
          <p className="text-white/50 mt-2 text-sm">You need an admin account to view orders.</p>
          <Link to="/dashboard" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline">← Dashboard</Link>
        </div>
      </div>
    );
  }

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matches = !q ||
      o.customer_name?.toLowerCase().includes(q) ||
      o.handle?.toLowerCase().includes(q) ||
      o.email?.toLowerCase().includes(q) ||
      o.order_number?.toLowerCase().includes(q);
    const stat = filter === "all" || o.status === filter;
    return matches && stat;
  });

  const counts = STATUSES.map((s) => ({ ...s, count: orders.filter((o) => o.status === s.id).length }));

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black">B</div>
            <span className="font-semibold">Admin <span className="text-fuchsia-400">Orders</span></span>
          </Link>
          <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">← Dashboard</Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-6">
        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={() => setView("dashboard")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "dashboard" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Dashboard</button>
          <button onClick={() => setView("users")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "users" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Users</button>
          <button onClick={() => setView("verification")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "verification" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Verification</button>
          <button onClick={() => setView("showcase")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "showcase" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Discovery</button>
          <button onClick={() => setView("support")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "support" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Support</button>
          <button onClick={() => setView("moderation")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "moderation" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Moderation</button>
          <button onClick={() => setView("nfc")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "nfc" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>NFC Registry</button>
          <button onClick={() => setView("provision")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "provision" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Provision Card</button>
          <button onClick={() => setView("nfc-bulk")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "nfc-bulk" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Create Products</button>
          <button onClick={() => setView("tap-orders")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "tap-orders" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Tap Orders</button>
          <button onClick={() => setView("orders")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "orders" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>All Orders</button>
          <button onClick={() => setView("fulfillment")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "fulfillment" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Fulfillment Queue</button>
          <button onClick={() => setView("digital-tap")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "digital-tap" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Digital Tap</button>
          <button onClick={() => setView("memberships")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "memberships" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Memberships</button>
          <button onClick={() => setView("profiles")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "profiles" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Profiles</button>
          <button onClick={() => setView('baddielinks')} className="px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white">BaddieLinks</button>
          <Button variant={view === 'wallet-test' ? 'secondary' : 'ghost'} onClick={() => setView('wallet-test')}>Wallet Test</Button>
          <Button variant={view === 'google-wallet' ? 'secondary' : 'ghost'} onClick={() => setView('google-wallet')}>Google Wallet</Button>
          <button onClick={() => setView("analytics")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "analytics" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Analytics</button>
          <button onClick={() => setView("audit")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "audit" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Audit Log</button>
          <button onClick={() => setView("baddie-ai")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "baddie-ai" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Baddie AI</button>
          <button onClick={() => setView("shorts")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "shorts" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Baddie Reels</button>
          <button onClick={() => setView("vibes-trial")} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${view === "vibes-trial" ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>Vibes Trial</button>
        </div>
        {view === 'wallet-test' && <AdminWalletTest />}
        {view === 'google-wallet' && <AdminGoogleWalletTest />}
        {view === "dashboard" && <AdminDashboard />}
        {view === "users" && <AdminUsers />}
        {view === "verification" && <AdminVerification />}
        {view === "support" && <AdminSupport />}
        {view === "moderation" && <AdminModeration />}
        {view === "nfc" && <AdminNfcRegistry />}
        {view === "provision" && <AdminProvisionCard />}
        {view === "nfc-bulk" && <AdminNfcBulkCreate />}
        {view === "analytics" && <ChartSuspense><LazyAdminAnalytics /></ChartSuspense>}
        {view === "audit" && <AdminAuditLog />}
        {view === "shorts" && <AdminShorts />}
        {view === "vibes-trial" && <AdminVibesTrial />}
        {view === "baddie-ai" && <AdminBaddieAi />}
        {view === "showcase" && <AdminShowcase />}
        {view === "fulfillment" && <FulfillmentQueue orders={orders} onReload={reload} />}
        {view === "tap-orders" && <AdminTapOrders />}
        {view === "digital-tap" && <DigitalTapAdmin />}
        {view === "memberships" && <AdminMemberships />}
        {view === "profiles" && <AdminProfiles />}
        {view === 'baddielinks' && <AdminBaddieLinks />}
        {view === "orders" && <>
        {provisionResult && <div className="mb-6"><CardProvisioningOutput result={provisionResult} onClose={() => setProvisionResult(null)} /></div>}
        <div className="mb-6 p-4 rounded-xl border border-white/10 bg-white/5 flex items-center gap-3">
          <Users className="w-5 h-5 text-fuchsia-400 shrink-0" />
          <div>
            <p className="text-2xl font-black leading-none">{memberCount === null ? <Loader2 className="w-5 h-5 animate-spin text-white/40" /> : memberCount === "Unavailable" ? <span className="text-base font-semibold text-white/50">Unavailable</span> : memberCount}</p>
            <p className="text-[10px] uppercase tracking-wider text-white/50 mt-1">Total registered members</p>
          </div>
        </div>
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
          {counts.map((s) => (
            <button
              key={s.id}
              onClick={() => setFilter(filter === s.id ? "all" : s.id)}
              className={`p-3 rounded-xl border text-left transition ${filter === s.id ? s.color : "border-white/10 bg-white/5 hover:border-white/20"}`}
            >
              <p className="text-2xl font-black">{s.count}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/50">{s.label}</p>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, handle, email, order #"
            className="pl-9 bg-white/5 border-white/10"
          />
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Order</th>
                  <th className="text-left px-4 py-3 font-medium">Customer</th>
                  <th className="text-left px-4 py-3 font-medium">Card</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-left px-4 py-3 font-medium">Shipping / Tracking</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((o) => {
                  const st = statusMap[o.status] || STATUSES[0];
                  const design = getTemplate(o.card_design);
                  return (
                    <tr key={o.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 align-top">
                        <p className="font-mono text-xs text-white/70">{o.order_number || o.id.slice(0, 8)}</p>
                        <p className="text-[10px] text-white/30">{new Date(o.created_date).toLocaleDateString()}</p>
                        {o.is_pro && <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">PRO</span>}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="font-medium">{o.customer_name}</p>
                        <p className="text-xs text-fuchsia-400">@{o.handle}</p>
                        <p className="text-[10px] text-white/40">{o.email}</p>
                        {o.nfc_url && (
                          <a href={o.nfc_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-white/50 hover:text-fuchsia-400 mt-1">
                            NFC URL <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-5 rounded grid place-items-center text-[10px] font-black" style={{ background: design?.bg, color: design?.accent }}>B</div>
                          <span className="text-xs text-white/60">{design?.label}</span>
                        </div>
                        {o.photo_url && <img src={o.photo_url} alt="" className="w-8 h-8 rounded mt-1 object-cover" />}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-1">
                          <button onClick={() => changeStatus(o, -1)} className="p-1 rounded hover:bg-white/10 text-white/40"><ChevronLeft className="w-3.5 h-3.5" /></button>
                          <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${st.color}`}>{st.label}</span>
                          <button onClick={() => changeStatus(o, 1)} className="p-1 rounded hover:bg-white/10 text-white/40"><ChevronRight className="w-3.5 h-3.5" /></button>
                        </div>
                        <select
                          value={o.status}
                          onChange={(e) => setStatus(o, e.target.value)}
                          className="mt-1.5 bg-white/5 border border-white/10 rounded text-[10px] px-1.5 py-1 text-white/60"
                        >
                          {STATUSES.map((s) => <option key={s.id} value={s.id} className="bg-[#1a1a24]">{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {editing === o.id ? (
                          <div className="space-y-1.5 w-52">
                            <Input value={editForm.shipping_name} onChange={(e) => setEditForm({ ...editForm, shipping_name: e.target.value })} placeholder="Ship to name" className="bg-white/5 border-white/10 h-8 text-xs" />
                            <Textarea value={editForm.shipping_address} onChange={(e) => setEditForm({ ...editForm, shipping_address: e.target.value })} placeholder="Address" className="bg-white/5 border-white/10 text-xs min-h-[40px]" />
                            <Input value={editForm.tracking_number} onChange={(e) => setEditForm({ ...editForm, tracking_number: e.target.value })} placeholder="Tracking #" className="bg-white/5 border-white/10 h-8 text-xs" />
                            <Textarea value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} placeholder="Notes" className="bg-white/5 border-white/10 text-xs min-h-[40px]" />
                            <div className="flex gap-1.5">
                              <Button size="sm" onClick={() => saveEdit(o)} className="h-7 text-xs rounded-lg bg-fuchsia-500">Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditing(null)} className="h-7 text-xs">Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <button onClick={() => startEdit(o)} className="text-left text-xs text-white/50 hover:text-white">
                            {o.shipping_name ? (<>
                              <p className="text-white/70">{o.shipping_name}</p>
                              <p className="text-[10px] text-white/40">{o.shipping_address}</p>
                              {o.tracking_number && <p className="text-[10px] text-cyan-400 flex items-center gap-1 mt-0.5"><Truck className="w-2.5 h-2.5" /> {o.tracking_number}</p>}
                            </>) : (
                              <span className="text-white/30">+ Add shipping</span>
                            )}
                            {o.notes && <p className="text-[10px] text-amber-300/70 mt-0.5">📝 {o.notes}</p>}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top text-right">
                        <p className="text-xs text-white/60">${(o.amount || 0).toFixed(2)}</p>
                        {o.nfc_url ? (
                          <p className="mt-1 font-mono text-[10px] text-fuchsia-400">/t/{o.nfc_url.split("/t/")[1]}</p>
                        ) : (
                          <button onClick={() => createCard(o)} className="mt-1 inline-flex items-center gap-1 text-[10px] text-white/50 hover:text-fuchsia-400">
                            <Nfc className="w-3 h-3" /> Create card
                          </button>
                        )}
                        <button onClick={() => setProofOrder(o)} className="mt-1 inline-flex items-center gap-1 text-[10px] text-white/50 hover:text-fuchsia-400">
                          <Eye className="w-3 h-3" /> View proof
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-white/40 text-sm">No orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>}
      </div>

      {proofOrder && (
        <AdminProofViewer order={proofOrder} onClose={() => setProofOrder(null)} />
      )}
    </div>
  );
}