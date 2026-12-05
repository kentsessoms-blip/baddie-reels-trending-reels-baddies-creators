import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Flag, Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { reelCall, reelThumbnailUrl } from "@/lib/reels";

const FILTERS = ["open", "actioned", "dismissed"];

// Reels members reported, one card per reel so every report on it is decided
// together. "Keep" dismisses the reports and leaves the reel alone; "Remove"
// takes the reel out of the feed and records the reports as actioned.
export default function AdminReportedReels() {
  const [filter, setFilter] = useState("open");
  const [reports, setReports] = useState(null);
  const [reels, setReels] = useState(new Map());
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const page = await base44.entities.ModerationReport.filter(
        { status: filter },
        { sort: "-created_date", limit: 100 }
      );
      const rows = (page.items || []).filter((row) => row.reported_vibe_id);
      setReports(rows);

      const ids = [...new Set(rows.map((row) => row.reported_vibe_id))];
      const reelPage = ids.length
        ? await base44.entities.BaddieLink.filter({ id: { $in: ids } }, { limit: 100 })
        : { items: [] };
      setReels(new Map((reelPage.items || []).map((reel) => [reel.id, reel])));
    } catch {
      setReports([]);
      setReels(new Map());
      setError("Reports couldn't load.");
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const row of reports || []) {
      const group = map.get(row.reported_vibe_id) || { reelId: row.reported_vibe_id, rows: [], latest: row };
      group.rows.push(row);
      map.set(row.reported_vibe_id, group);
    }
    return [...map.values()];
  }, [reports]);

  const decide = async (group, decision) => {
    setBusyId(group.reelId);
    setError(null);
    try {
      if (decision === "remove") {
        const res = await reelCall("adminReels", {
          action: "remove",
          reel_id: group.reelId,
          reason: "Removed after a member report",
        });
        if (res?.error) throw new Error(res.error);
      }
      const patch = decision === "remove"
        ? { status: "actioned", action_taken: "hidden", handled_at: new Date().toISOString() }
        : { status: "dismissed", handled_at: new Date().toISOString() };
      await base44.entities.ModerationReport.bulkUpdate(group.rows.map((row) => ({ id: row.id, ...patch })));
      toast({ title: decision === "remove" ? "Reel removed" : "Reports dismissed" });
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "That action failed.");
    }
    setBusyId(null);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Flag className="h-4 w-4 text-fuchsia-400" /> Reported reels
          </h2>
          <p className="mt-0.5 text-xs text-white/50">Every member report filed against a reel, newest first.</p>
        </div>
        <div className="flex gap-1.5">
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold capitalize ${filter === key ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 border border-white/10 hover:text-white"}`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-2.5 text-xs text-rose-100">{error}</p>}

      {reports === null ? (
        <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
      ) : groups.length === 0 ? (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-white/50">
          No {filter} reel reports.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {groups.map((group) => {
            const reel = reels.get(group.reelId);
            const thumb = reel ? reelThumbnailUrl(reel) : null;
            const title = reel?.label || group.latest.reported_vibe_title || "Untitled reel";
            const reasons = [...new Set(group.rows.map((row) => row.reason).filter(Boolean))];
            const creator = reel?.profile_username || group.latest.profile_username;
            return (
              <li key={group.reelId} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="relative block aspect-[9/16] w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                    {thumb
                      ? <Image src={thumb} alt="" className="h-full w-full object-cover" fittingType="fill" />
                      : <span className="grid h-full w-full place-items-center text-[9px] font-bold uppercase text-white/40">Reel</span>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white/90">{title}</p>
                    <p className="mt-0.5 text-[11px] text-white/50">
                      @{creator || "unknown"} · {group.rows.length} {group.rows.length === 1 ? "report" : "reports"} · {new Date(group.latest.created_date).toLocaleDateString()}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {reasons.map((reason) => (
                        <span key={reason} className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] font-bold capitalize text-white/70">{reason}</span>
                      ))}
                    </div>
                    {group.latest.detail && <p className="mt-2 text-xs leading-relaxed text-white/70">{group.latest.detail}</p>}
                    {reel?.url && (
                      <a href={reel.url} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300 hover:underline">
                        Watch reel <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {filter === "open" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === group.reelId}
                      onClick={() => decide(group, "keep")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 text-xs font-bold text-white disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Keep reel
                    </button>
                    <button
                      type="button"
                      disabled={busyId === group.reelId}
                      onClick={() => decide(group, "remove")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-400/40 px-3.5 text-xs font-bold text-rose-200 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove reel
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}