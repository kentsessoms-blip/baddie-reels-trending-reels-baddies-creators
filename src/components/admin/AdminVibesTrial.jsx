import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, CheckCircle2, Clock, Gift } from "lucide-react";

// Admin view of the First-1000 Vibes trial: counters + claim list with
// conversion status (backfilled server-side from live entitlements).

export default function AdminVibesTrial() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("adminVibesTrial", {});
      setData(res.data || null);
    } catch {
      setData(null);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-400" /></div>;
  if (!data) return <p className="text-sm text-white/50">Couldn't load trial data.</p>;

  const claims = data.claims || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold">First-1000 Vibes Trial</h2>
        <p className="text-xs text-white/50">1 month of Baddie Reels free per member. Vibes-only — AI and Store stay paid.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <Gift className="h-5 w-5 text-fuchsia-400" />
          <p className="mt-2 text-2xl font-black">{data.total_claims}</p>
          <p className="text-[10px] uppercase tracking-wider text-white/50">Claims</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <Clock className="h-5 w-5 text-white/50" />
          <p className="mt-2 text-2xl font-black">{data.spots_left}</p>
          <p className="text-[10px] uppercase tracking-wider text-white/50">Spots left</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <p className="mt-2 text-2xl font-black">{data.converted_count}</p>
          <p className="text-[10px] uppercase tracking-wider text-white/50">Converted to Premium</p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Member</th>
                <th className="text-left px-4 py-3 font-medium">Claimed</th>
                <th className="text-left px-4 py-3 font-medium">Expires</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {claims.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-white/40">No claims yet.</td></tr>
              )}
              {claims.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium">{c.display_name || c.username || "—"}</p>
                    {c.username && <p className="text-xs text-fuchsia-400">@{c.username}</p>}
                  </td>
                  <td className="px-4 py-3 align-top text-xs text-white/60">
                    {c.claimed_at ? new Date(c.claimed_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 align-top text-xs text-white/60">
                    {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 align-top">
                    {c.converted ? (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">Converted</span>
                    ) : c.status === "expired" ? (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-white/50">Expired</span>
                    ) : (
                      <span className="rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">Active</span>
                    )}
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