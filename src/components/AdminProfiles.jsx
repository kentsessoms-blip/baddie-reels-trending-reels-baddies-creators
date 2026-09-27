import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Loader2, Search, ExternalLink } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const STATUS_STYLE = {
  public: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  private: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  paused: "border-white/15 bg-white/5 text-white/50",
};

export default function AdminProfiles() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [profiles, setProfiles] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await base44.functions.invoke("listAdminProfiles", { query, page });
        if (active) { setProfiles(data.profiles); setHasMore(data.hasMore); setError(""); }
      } catch (e) {
        if (active) { setProfiles([]); setHasMore(false); setError("Could not load profiles. Please try again."); }
      } finally { if (active) setLoading(false); }
    }, query ? 300 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [query, page]);

  const adminAge = async (profileId, action, value) => {
    try {
      await base44.functions.invoke("adminAgeRestriction", { profile_id: profileId, action, value });
      const { data } = await base44.functions.invoke("listAdminProfiles", { query, page });
      setProfiles(data.profiles);
      setHasMore(data.hasMore);
      toast({ title: "Age restriction updated" });
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  return (
    <section aria-label="Profiles">
      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder="Search name, @handle, or email" aria-label="Search profiles" className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/40" />
      </div>
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider"><tr>{["Name", "Handle", "Email", "Location", "Joined", "18+", "Status", "Profile"].map((h) => <th key={h} scope="col" className="text-left px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={8} className="px-4 py-12 text-center"><Loader2 className="w-5 h-5 mx-auto animate-spin text-fuchsia-400" /><span className="sr-only">Loading profiles</span></td></tr> : error ? <tr><td colSpan={8} className="px-4 py-12 text-center text-red-300">{error}</td></tr> : profiles.length === 0 ? <tr><td colSpan={8} className="px-4 py-12 text-center text-white/50">No profiles found.</td></tr> : profiles.map((p) => {
              const href = `/${encodeURIComponent(p.username.replace(/^@/, ""))}`;
              return <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-medium">{p.display_name}</td>
                <td className="px-4 py-3 text-fuchsia-300 whitespace-nowrap">@{p.username}</td>
                <td className="px-4 py-3 text-white/70">{p.email || "—"}</td>
                <td className="px-4 py-3 text-white/70">{p.location || "—"}</td>
                <td className="px-4 py-3 text-white/50 whitespace-nowrap">{p.created_date ? new Date(p.created_date).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3">
                  {p.is_age_restricted ? (
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-lg border border-rose-400/30 bg-rose-500/15 text-[10px] font-semibold text-rose-300">18+ · {p.age_restriction_status === "pending_review" ? "pending" : p.age_restriction_status === "approved" ? "approved" : p.age_restriction_status === "rejected" ? "rejected" : "review"}</span>
                      <div className="flex gap-1">
                        <button onClick={() => adminAge(p.id, "set_status", "approved")} className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25">Approve</button>
                        <button onClick={() => adminAge(p.id, "set_status", "rejected")} className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-300 hover:bg-red-500/25">Reject</button>
                        <button onClick={() => adminAge(p.id, "toggle_restricted", false)} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/60 hover:bg-white/10">Off</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => adminAge(p.id, "toggle_restricted", true)} className="text-[10px] px-2 py-0.5 rounded border border-white/10 text-white/40 hover:border-rose-400/40 hover:text-rose-300">Mark 18+</button>
                  )}
                </td>
                <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium capitalize ${STATUS_STYLE[p.visibility] || STATUS_STYLE.public}`}>{p.visibility}</span></td>
                <td className="px-4 py-3"><a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fuchsia-300 hover:text-fuchsia-200 focus-visible:underline">View <ExternalLink className="w-3.5 h-3.5" /></a></td>
              </tr>;
            })}
          </tbody>
        </table></div>
      </div>
      <div className="flex items-center justify-end gap-3 mt-4 text-sm">
        <button type="button" disabled={loading || page === 0} onClick={() => setPage((n) => n - 1)} className="px-3 py-2 rounded-lg border border-white/10 disabled:opacity-40 hover:border-fuchsia-500/40">Previous</button>
        <span className="text-white/60">Page {page + 1}</span>
        <button type="button" disabled={loading || !hasMore} onClick={() => setPage((n) => n + 1)} className="px-3 py-2 rounded-lg border border-white/10 disabled:opacity-40 hover:border-fuchsia-500/40">Next</button>
      </div>
    </section>
  );
}