import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Search, ExternalLink, MessageCircle } from "lucide-react";
import AdminMemberMessageDialog from "@/components/admin/AdminMemberMessageDialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import AdminMemberIdLookup from "@/components/admin/AdminMemberIdLookup";

const TIERS = ["free", "premium", "vip"];
const DORMANT_DAYS = 14;

function tierColor(tier) {
  return tier === "premium" ? "border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-200"
    : tier === "vip" ? "border-amber-400/30 bg-amber-500/10 text-amber-200"
    : "border-white/10 bg-white/5 text-white/50";
}

function statusOf(profile) {
  if (profile?.subscription_status === "canceled" || profile?.subscription_status === "past_due") return "expired";
  const updated = profile?.updated_date ? new Date(profile.updated_date) : null;
  if (updated && (Date.now() - updated.getTime()) > DORMANT_DAYS * 864e5) return "dormant";
  return "active";
}

export default function AdminMembersPage() {
  const [q, setQ] = useState("");
  const [messageMember, setMessageMember] = useState(null);
  const [users, setUsers] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [vibeCounts, setVibeCounts] = useState({});
  const [aiCounts, setAiCounts] = useState({});
  const [cardOwners, setCardOwners] = useState(new Set());
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cardFilter, setCardFilter] = useState("all");
  const [busy, setBusy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const monthKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    (async () => {
      try {
        const [userRes, profilePage, vibeAgg, aiAgg, cardsPage] = await Promise.all([
          base44.functions.invoke("adminUserManagement", { action: "list", query: "", limit: 200 }).then(r => r.data.users || []),
          base44.entities.BaddieProfile.filter({}, { sort: "-created_date", limit: 500 }).then(p => p.items || []).catch(() => []),
          base44.entities.BaddieLink.aggregate({ query: { category: "reel" }, groupBy: "created_by_id" }).then(a => a.rows || []).catch(() => []),
          base44.entities.AiUsageEvent.aggregate({ query: { month_key: monthKey }, groupBy: "user_id" }).then(a => a.rows || []).catch(() => []),
          base44.entities.NfcCard.filter({ claimed: true }, { sort: "-created_date", limit: 500, fields: ["owner_id"] }).then(p => p.items || []).catch(() => []),
        ]);
        let list = userRes;
        // Any member the app has not stamped yet is given their personal ID
        // number now, then the list is read back so everyone shows one.
        if (list.some((u) => !u.member_number)) {
          await base44.functions.invoke("backfillMemberIdentities", {}).catch(() => {});
          list = await base44.functions
            .invoke("adminUserManagement", { action: "list", query: "", limit: 200 })
            .then((r) => r.data.users || [])
            .catch(() => list);
        }
        setUsers(list);
        setProfiles(profilePage);
        setVibeCounts(Object.fromEntries(vibeAgg.map(r => [r.created_by_id, r.count])));
        setAiCounts(Object.fromEntries(aiAgg.map(r => [r.user_id, r.count])));
        setCardOwners(new Set(cardsPage.map(c => c.owner_id).filter(Boolean)));
      } catch { setUsers([]); }
      setLoading(false);
    })();
  }, []);

  const profileByUserId = useMemo(() => {
    const m = new Map();
    profiles.forEach(p => { if (p.created_by_id && !m.has(p.created_by_id)) m.set(p.created_by_id, p); });
    return m;
  }, [profiles]);

  const rows = useMemo(() => {
    if (!users) return [];
    return users.map(u => {
      const p = profileByUserId.get(u.id) || {};
      return { ...u, location: p.location || "", updated_date: p.updated_date || p.created_date, hasCard: cardOwners.has(u.id), vibeCount: vibeCounts[u.id] || 0, aiCount: aiCounts[u.id] || 0, _status: statusOf(p) };
    });
  }, [users, profileByUserId, cardOwners, vibeCounts, aiCounts]);

  const filtered = useMemo(() => {
    const query = q.toLowerCase().trim();
    return rows.filter(r => {
      if (query && !(r.name?.toLowerCase().includes(query) || r.email?.toLowerCase().includes(query) || r.username?.toLowerCase().includes(query))) return false;
      if (tierFilter !== "all" && r.tier !== tierFilter) return false;
      if (statusFilter !== "all" && r._status !== statusFilter) return false;
      if (cardFilter === "yes" && !r.hasCard) return false;
      if (cardFilter === "no" && r.hasCard) return false;
      return true;
    });
  }, [rows, q, tierFilter, statusFilter, cardFilter]);

  const setTier = async (u, tier) => {
    setBusy(u.id + tier);
    try {
      if (tier === "vip") {
        const p = profileByUserId.get(u.id);
        if (p) await base44.entities.BaddieProfile.update(p.id, { subscription_plan: "vip", is_pro: true });
      } else {
        await base44.functions.invoke("adminUserManagement", { action: "set_tier", user_id: u.id, tier });
      }
      toast({ title: `Tier set to ${tier}` });
      const profilePage = await base44.entities.BaddieProfile.filter({}, { sort: "-created_date", limit: 500 });
      setProfiles(profilePage.items || []);
    } catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); }
    setBusy(null);
  };

  const toggleSuspend = async (u) => {
    const action = u.status === "suspended" ? "unsuspend" : "suspend";
    setBusy(u.id + "suspend");
    try {
      await base44.functions.invoke("adminUserManagement", { action, user_id: u.id });
      const res = await base44.functions.invoke("adminUserManagement", { action: "list", query: "", limit: 200 });
      setUsers(res.data.users || []);
      toast({ title: action === "suspend" ? "Suspended" : "Restored" });
    } catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); }
    setBusy(null);
  };

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Members</h1>
        <p className="text-sm text-white/50 mt-1">{filtered.length} of {users?.length || 0} members</p>
      </div>
      <AdminMemberIdLookup onMessage={setMessageMember} />
      {messageMember && <AdminMemberMessageDialog key={messageMember.id} member={messageMember} onClose={() => setMessageMember(null)} />}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, username" className="pl-9 bg-white/5 border-white/10" />
        </div>
        <select value={tierFilter} onChange={e => setTierFilter(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 text-sm">
          <option value="all" className="bg-[#1a1a24]">All tiers</option>
          {TIERS.map(t => <option key={t} value={t} className="bg-[#1a1a24] capitalize">{t}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 text-sm">
          <option value="all" className="bg-[#1a1a24]">All statuses</option>
          <option value="active" className="bg-[#1a1a24]">Active</option>
          <option value="dormant" className="bg-[#1a1a24]">Dormant 14+</option>
          <option value="expired" className="bg-[#1a1a24]">Expired</option>
        </select>
        <select value={cardFilter} onChange={e => setCardFilter(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 text-sm">
          <option value="all" className="bg-[#1a1a24]">All cards</option>
          <option value="yes" className="bg-[#1a1a24]">Has /t card</option>
          <option value="no" className="bg-[#1a1a24]">No card</option>
        </select>
      </div>
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Member</th>
                <th className="text-left px-4 py-3 font-medium">ID number</th>
                <th className="text-left px-4 py-3 font-medium">Tier</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Region</th>
                <th className="text-left px-4 py-3 font-medium">Joined</th>
                <th className="text-left px-4 py-3 font-medium">Last active</th>
                <th className="text-right px-4 py-3 font-medium">Vibes</th>
                <th className="text-right px-4 py-3 font-medium">AI (mo)</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setMessageMember(u)} className="text-left hover:underline focus-visible:underline" aria-label={`Message ${u.name || u.username || u.email}`}>
                      <span className="block font-medium">{u.name || u.username || u.email}</span>
                      {u.username && <span className="block text-xs text-vibes-pink">@{u.username}</span>}
                    </button>
                    <p className="text-xs text-white/40">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tracking-wider text-fuchsia-300">{u.member_number || "—"}</td>
                  <td className="px-4 py-3">
                    <select value={u.tier} onChange={e => setTier(u, e.target.value)} disabled={!!busy}
                      className={`bg-white/5 border rounded px-2 py-1 text-xs ${tierColor(u.tier)}`}>
                      {TIERS.map(t => <option key={t} value={t} className="bg-[#1a1a24]">{t}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-[11px] ${u._status === "active" ? "bg-emerald-500/20 text-emerald-300" : u._status === "dormant" ? "bg-amber-500/20 text-amber-300" : "bg-red-500/20 text-red-300"}`}>{u._status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/50">{u.location || "—"}</td>
                  <td className="px-4 py-3 text-xs text-white/50">{u.created_date ? new Date(u.created_date).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 text-xs text-white/50">{u.updated_date ? new Date(u.updated_date).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 text-right">{u.vibeCount}</td>
                  <td className="px-4 py-3 text-right">{u.aiCount}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button type="button" onClick={() => setMessageMember(u)} className="mr-3 inline-flex items-center gap-1 text-xs text-vibes-pink"><MessageCircle className="h-3 w-3" />Message</button>
                    {u.username && <Link to={`/${u.username}`} target="_blank" className="text-xs text-white/60 hover:text-fuchsia-400 mr-3 inline-flex items-center gap-1"><ExternalLink className="h-3 w-3" />View</Link>}
                    <button onClick={() => toggleSuspend(u)} disabled={busy === u.id + "suspend"} className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50">{u.status === "suspended" ? "Restore" : "Suspend"}</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={10} className="px-4 py-10 text-center text-white/40">No members found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="md:hidden divide-y divide-white/5">
          {filtered.map(u => (
            <div key={u.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => setMessageMember(u)} className="text-left hover:underline" aria-label={`Message ${u.name || u.username || u.email}`}><span className="block font-medium">{u.name || u.username || u.email}</span><span className="block text-xs text-vibes-pink">{u.username ? `@${u.username}` : u.email}</span></button>
                <span className={`px-2 py-1 rounded text-[11px] ${tierColor(u.tier)}`}>{u.tier}</span>
              </div>
              <p className="text-xs text-white/40">ID <span className="font-mono tracking-wider text-fuchsia-300">{u.member_number || "—"}</span></p>
              <div className="grid grid-cols-3 gap-2 text-xs text-white/50">
                <div>Status: <span className="text-white/80">{u._status}</span></div>
                <div>Vibes: <span className="text-white/80">{u.vibeCount}</span></div>
                <div>AI: <span className="text-white/80">{u.aiCount}</span></div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setMessageMember(u)} className="inline-flex items-center gap-1 text-xs text-vibes-pink"><MessageCircle className="h-3 w-3" />Message</button>
                {u.username && <Link to={`/${u.username}`} target="_blank" className="text-xs text-fuchsia-400 flex items-center gap-1"><ExternalLink className="h-3 w-3" />View profile</Link>}
                <button onClick={() => toggleSuspend(u)} className="text-xs text-red-400 ml-auto">{u.status === "suspended" ? "Restore" : "Suspend"}</button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="p-8 text-center text-white/40 text-sm">No members found.</p>}
        </div>
      </div>
    </div>
  );
}