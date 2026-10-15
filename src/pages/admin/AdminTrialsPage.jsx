import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Gift, Clock, CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminTrialsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState("all");

  useEffect(() => {
    base44.functions.invoke("adminVibesTrial", {}).then(r => setData(r.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  const claims = useMemo(() => {
    const list = data?.claims || [];
    if (segment === "expiring") {
      const threeDays = Date.now() + 3 * 864e5;
      return list.filter(c => c.status === "active" && new Date(c.expires_at).getTime() <= threeDays);
    }
    return list;
  }, [data, segment]);

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  if (!data) return <p className="text-sm text-white/50">Couldn't load trial data.</p>;

  const now = Date.now();
  const threeDays = now + 3 * 864e5;
  const activeCount = (data.claims || []).filter(c => c.status === "active" && new Date(c.expires_at).getTime() > now).length;
  const expiringCount = (data.claims || []).filter(c => c.status === "active" && new Date(c.expires_at).getTime() <= threeDays).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Trials</h1>
        <p className="text-sm text-white/50 mt-1">First-1000 Vibes trial claims and conversions.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]"><Gift className="h-5 w-5 text-fuchsia-400" /><p className="mt-2 text-2xl font-black">{data.total_claims}</p><p className="text-[10px] uppercase tracking-wider text-white/50">Total claims</p></div>
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]"><Clock className="h-5 w-5 text-white/50" /><p className="mt-2 text-2xl font-black">{activeCount}</p><p className="text-[10px] uppercase tracking-wider text-white/50">Active</p></div>
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]"><CheckCircle2 className="h-5 w-5 text-emerald-400" /><p className="mt-2 text-2xl font-black">{data.converted_count}</p><p className="text-[10px] uppercase tracking-wider text-white/50">Converted</p></div>
        <div className="p-4 rounded-xl border border-amber-400/20 bg-amber-500/[0.06]"><AlertCircle className="h-5 w-5 text-amber-400" /><p className="mt-2 text-2xl font-black">{expiringCount}</p><p className="text-[10px] uppercase tracking-wider text-white/50">Expiring ≤ 3 days</p></div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => setSegment("all")} className={`px-4 py-2 rounded-lg text-sm font-medium ${segment === "all" ? "bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white border border-white/10"}`}>All claims ({data.total_claims})</button>
        <button onClick={() => setSegment("expiring")} className={`px-4 py-2 rounded-lg text-sm font-medium ${segment === "expiring" ? "bg-amber-500/15 text-amber-300 border border-amber-500/30" : "text-white/50 hover:text-white border border-white/10"}`}>Expiring ≤ 3 days ({expiringCount})</button>
      </div>
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr><th className="text-left px-4 py-3 font-medium">Member</th><th className="text-left px-4 py-3 font-medium">Claimed</th><th className="text-left px-4 py-3 font-medium">Expires</th><th className="text-left px-4 py-3 font-medium">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {claims.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-white/40">No claims in this segment.</td></tr>}
              {claims.map(c => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><p className="font-medium">{c.display_name || c.username || "—"}</p>{c.username && <p className="text-xs text-fuchsia-400">@{c.username}</p>}</td>
                  <td className="px-4 py-3 text-xs text-white/60">{c.claimed_at ? new Date(c.claimed_at).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 text-xs text-white/60">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    {c.converted ? <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">Converted</span>
                      : c.status === "expired" ? <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-white/50">Expired</span>
                      : new Date(c.expires_at).getTime() <= threeDays ? <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-200">Expiring soon</span>
                      : <span className="rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">Active</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}