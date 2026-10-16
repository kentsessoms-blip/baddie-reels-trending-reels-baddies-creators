import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { useInfiniteQuery } from '@tanstack/react-query';
import { locationLabel } from '@/lib/memberLocation';

const STATUSES = ["open", "actioned", "dismissed"];

export default function AdminModeration({ location = {} }) {
  const [filter, setFilter] = useState('open');
  const query = { status: filter, ...(location.country_code ? { country_code: location.country_code } : {}), ...(location.state_code ? { state_code: location.state_code.trim() } : {}), ...(location.city?.trim() ? { city_key: location.city.trim().replace(/\s+/g, ' ').toLowerCase() } : {}) };
  const feed = useInfiniteQuery({ queryKey: ['moderation-reports', query], initialPageParam: null,
    queryFn: ({ pageParam }) => base44.entities.ModerationReport.filter(query, { sort: '-created_date', limit: 50, cursor: pageParam || undefined }),
    getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  const items = feed.isPending ? null : (feed.data?.pages || []).flatMap(page => page.items);
  const load = () => feed.refetch();

  const handleVibe = async (r) => {
    try {
      await base44.functions.invoke("adminReels", { action: "reject", reel_id: r.reported_vibe_id, reason: "Removed after report" });
      await base44.entities.ModerationReport.update(r.id, { status: "actioned", action_taken: "hidden", handled_at: new Date().toISOString() });
      toast({ title: "Vibe unpublished" });
      load();
    } catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); }
  };
  const handle = async (r, action) => {
    try {
      if (action === "hide") {
        await base44.entities.BaddieProfile.update(r.profile_id, { visibility: "paused" });
        await base44.entities.ModerationReport.update(r.id, { status: "actioned", action_taken: "hidden", handled_at: new Date().toISOString() });
      } else if (action === "suspend" && r.profile_owner_id) {
        await base44.functions.invoke("adminUserManagement", { action: "suspend", user_id: r.profile_owner_id });
        await base44.entities.ModerationReport.update(r.id, { status: "actioned", action_taken: "suspended", handled_at: new Date().toISOString() });
      } else if (action === "dismiss") {
        await base44.entities.ModerationReport.update(r.id, { status: "dismissed", handled_at: new Date().toISOString() });
      }
      toast({ title: `Report ${action === "dismiss" ? "dismissed" : "actioned"}` });
      load();
    } catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); }
  };

  return (
    <div>
      {feed.isError && <p role="alert" className="mb-3 text-vibes-pink">Reports could not load. <button onClick={load} className="underline">Retry</button></p>}
      <div className="flex gap-2 mb-4">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize ${filter === s ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>{s}</button>
        ))}
      </div>
      {items === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : items.length === 0 ? (
        <p className="text-white/40 text-sm py-8 text-center">No {filter} reports.</p>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold capitalize">{r.reason} <span className="text-fuchsia-400 font-normal">@{r.profile_username}</span></p>
                  <p className="text-xs text-vibes-paper/60">{locationLabel(r) || 'Location not provided'}</p>
                  {r.reported_vibe_title && <p className="text-xs text-white/50 mt-0.5">Vibe: "{r.reported_vibe_title}"</p>}
                  <p className="text-xs text-white/40">{new Date(r.created_date).toLocaleString()}</p>
                  {r.detail && <p className="text-sm text-white/70 mt-2">{r.detail}</p>}
                  {r.action_taken && r.action_taken !== "none" && <p className="text-xs text-amber-300 mt-1">Action: {r.action_taken}</p>}
                </div>
                {filter === "open" && (
                  <div className="flex flex-wrap gap-2">
                    {r.reported_vibe_id && <button onClick={() => handleVibe(r)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30">Unpublish vibe</button>}
                    <button onClick={() => handle(r, "hide")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30">Hide profile</button>
                    <button onClick={() => handle(r, "suspend")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30">Suspend</button>
                    <button onClick={() => handle(r, "dismiss")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-white/60 border border-white/10 hover:bg-white/10">Dismiss</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {feed.hasNextPage && <button type="button" onClick={() => feed.fetchNextPage()} disabled={feed.isFetchingNextPage} className="mt-4 rounded-full border border-vibes-paper/30 px-4 py-2 text-sm">{feed.isFetchingNextPage ? 'Loading…' : 'Load more reports'}</button>}
    </div>
  );
}