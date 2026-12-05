import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, XCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { reelCall, reelThumbnailUrl } from "@/lib/reels";

// Reels the automated first pass held for a human. Nothing here is live yet:
// publishing sends it to the feed, rejecting keeps it off.
export default function AdminAiHeldReels() {
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await reelCall("adminReels", { action: "list" });
      if (data?.error) setError(data.error);
      setItems((data?.pending || []).filter((reel) => reel.ai_held));
    } catch {
      setItems([]);
      setError("Held reels couldn't load.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (reel, action) => {
    setBusyId(reel.id);
    setError(null);
    try {
      const res = await reelCall("adminReels", {
        action,
        reel_id: reel.id,
        reason: action === "reject" ? "Rejected from the moderation flags view" : "",
      });
      if (res?.error) throw new Error(res.error);
      toast({ title: action === "reject" ? "Reel rejected" : "Reel published" });
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "That action failed.");
    }
    setBusyId(null);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <ShieldAlert className="h-4 w-4 text-amber-300" /> Held by automated review
      </h2>
      <p className="mt-0.5 text-xs text-white/50">Reels the first pass flagged for a person to decide. None of these are live.</p>

      {error && <p role="alert" className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-2.5 text-xs text-rose-100">{error}</p>}

      {items === null ? (
        <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
      ) : items.length === 0 ? (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-white/50">
          Nothing held right now.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((reel) => (
            <li key={reel.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex flex-wrap items-start gap-3">
                <span className="relative block aspect-[9/16] w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                  {reelThumbnailUrl(reel)
                    ? <Image src={reelThumbnailUrl(reel)} alt="" className="h-full w-full object-cover" fittingType="fill" />
                    : <span className="grid h-full w-full place-items-center text-[9px] font-bold uppercase text-white/40">Reel</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white/90">{reel.title}</p>
                  <p className="mt-0.5 text-[11px] text-white/50">@{reel.creator?.username || "unknown"} · {reel.platform_label}</p>
                  {reel.ai_reason && <p className="mt-1.5 text-xs leading-relaxed text-white/70">{reel.ai_reason}</p>}
                  {(reel.ai_categories || []).length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {reel.ai_categories.map((category) => (
                        <span key={category} className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-200">{category}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === reel.id}
                  onClick={() => act(reel, "approve")}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                </button>
                <button
                  type="button"
                  disabled={busyId === reel.id}
                  onClick={() => act(reel, "reject")}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-400/40 px-3.5 text-xs font-bold text-rose-200 disabled:opacity-50"
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}