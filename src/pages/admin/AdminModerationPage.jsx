import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, Star, XCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, REEL_PLATFORM_META, reelThumbnailUrl } from "@/lib/reels";
import { base44 } from "@/api/base44Client";
import AdminModeration from '@/components/admin/AdminModeration';
import MemberLocationFields from '@/components/profile/MemberLocationFields';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { locationLabel } from '@/lib/memberLocation';

export default function AdminModerationPage() {
  const [draftLocation, setDraftLocation] = useState({ country_code: '', state_code: '', city: '' });
  const location = useDebouncedValue(draftLocation, 300);
  const [queue, setQueue] = useState(null);
  const [profiles, setProfiles] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [reasons, setReasons] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await reelCall("adminReels", { action: "list", location });
      if (data?.error) setError(data.error);
      setQueue(data || { pending: [], published: [], rejected: [] });
      const profileIds = Array.from(new Set((data?.pending || []).map(r => r.creator?.profile_id).filter(Boolean)));
      if (profileIds.length) {
        const page = await base44.entities.BaddieProfile.filter({ id: { $in: profileIds } }, { limit: 200 });
        const m = new Map((page.items || []).map(p => [p.id, p]));
        setProfiles(m);
      }
    } catch { setError("The queue couldn't load."); }
    setLoading(false);
  }, [location]);

  useEffect(() => { load(); }, [load]);

  const act = async (action, reel) => {
    setBusyId(reel.id); setError(null);
    try {
      const res = await reelCall("adminReels", { action, reel_id: reel.id, reason: reasons[reel.id] || "" });
      if (res?.error) setError(res.error);
      await load();
    } catch (e) { setError(e?.response?.data?.error || "That action failed."); }
    setBusyId(null);
  };

  const pending = queue?.pending || [];
  const sortedPending = [...pending].sort((a, b) => {
    const aVip = profiles.get(a.creator?.profile_id)?.subscription_plan === "vip" ? 1 : 0;
    const bVip = profiles.get(b.creator?.profile_id)?.subscription_plan === "vip" ? 1 : 0;
    if (aVip !== bVip) return bVip - aVip;
    return 0;
  });

  const renderRow = (reel, actions) => (
    <li key={reel.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-wrap items-start gap-3">
        <span className="relative block aspect-[9/16] w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/40">
          {reelThumbnailUrl(reel) ? <Image src={reelThumbnailUrl(reel)} alt="" className="h-full w-full object-cover" fittingType="fill" />
            : <span className="grid h-full w-full place-items-center text-[9px] font-bold uppercase text-white/45">{REEL_PLATFORM_META[reel.platform]?.label || "Vibe"}</span>}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white/90">{reel.title}</p>
            {profiles.get(reel.creator?.profile_id)?.subscription_plan === "vip" && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-full px-2 py-0.5"><Star className="h-3 w-3" />VIP priority</span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-white/50">@{reel.creator?.username || "unknown"} · {reel.platform_label}</p>
          <p className="mt-0.5 text-xs text-vibes-paper/60">{locationLabel(reel.creator) || 'Location not provided'}</p>
          <p className="mt-0.5 text-[11px] text-white/40">{reel.submitted_at ? `Submitted ${new Date(reel.submitted_at).toLocaleDateString()}` : `Added ${new Date(reel.created_date).toLocaleDateString()}`}</p>
          {reel.review_note && <p className="mt-0.5 text-[11px] text-white/45">Note: {reel.review_note}</p>}
          <a href={reel.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300 hover:underline">Watch on {reel.platform_label} <ExternalLink className="h-3 w-3" /></a>
        </div>
      </div>
      <input value={reasons[reel.id] || ""} onChange={e => setReasons(r => ({ ...r, [reel.id]: e.target.value }))} placeholder="Reason / moderator note (recorded, shown to member)" className="mt-3 min-h-[38px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35 focus:border-fuchsia-400/60 focus:outline-none" />
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map(a => <button key={a.action} type="button" disabled={busyId === reel.id} onClick={() => act(a.action, reel)} className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold disabled:opacity-50 ${a.style}`}><a.Icon className="h-3.5 w-3.5" /> {a.label}</button>)}
      </div>
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Moderation Queue</h1>
          <p className="text-sm text-white/50 mt-1">Approve or reject vibes submitted to the public feed. VIP members' items are sorted to the top.</p>
        </div>
        <button type="button" onClick={load} className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-semibold text-white/75"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      <MemberLocationFields value={draftLocation} onChange={setDraftLocation} filtering />
      <section className="space-y-3 rounded-2xl border border-vibes-paper/15 bg-vibes-panel p-4"><h2 className="text-lg font-bold">Reported videos and profiles</h2><AdminModeration location={location} /></section>
      <h2 className="text-lg font-bold">Pending video approvals</h2>
      {error && <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">{error}</p>}
      {loading && !queue ? <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
        : sortedPending.length === 0 ? <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/50">Nothing waiting for review.</p>
        : <ul className="space-y-3">{sortedPending.map(r => renderRow(r, [
            { action: "approve", label: "Approve & publish", Icon: CheckCircle2, style: "bg-emerald-500 text-white" },
            { action: "reject", label: "Reject", Icon: XCircle, style: "border border-rose-400/40 text-rose-200" },
          ]))}</ul>}
    </div>
  );
}