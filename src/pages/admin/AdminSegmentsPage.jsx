import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Copy, Check, TrendingUp, Moon, VideoOff } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const DORMANT_DAYS = 14;

export default function AdminSegmentsPage() {
  const [segments, setSegments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 864e5);
        const dormantCutoff = new Date(now.getTime() - DORMANT_DAYS * 864e5);
        const [vibeAgg, profilePage, trialRes] = await Promise.all([
          base44.entities.BaddieLink.aggregate({ query: { category: "reel", created_date: { $gte: weekAgo.toISOString() } }, groupBy: "created_by_id", sort: "-count" }).then(a => a.rows || []).catch(() => []),
          base44.entities.BaddieProfile.filter({}, { sort: "-created_date", limit: 500 }).then(p => p.items || []).catch(() => []),
          base44.functions.invoke("adminVibesTrial", {}).then(r => r.data).catch(() => null),
        ]);
        const allUserIds = new Set([
          ...vibeAgg.map(r => r.created_by_id),
          ...profilePage.map(p => p.created_by_id),
          ...(trialRes?.claims || []).map(c => c.user_id),
        ].filter(Boolean));
        const userPage = allUserIds.size ? await base44.entities.User.filter({ id: { $in: [...allUserIds] } }, { limit: 500 }).catch(() => ({ items: [] })) : { items: [] };
        const users = userPage.items || [];
        const emailById = new Map(users.map(u => [u.id, u.email]));
        const usernameById = new Map(profilePage.map(p => [p.created_by_id, p.username]));

        const topPosters = vibeAgg.slice(0, 50).map(r => ({ userId: r.created_by_id, username: usernameById.get(r.created_by_id), email: emailById.get(r.created_by_id), count: r.count })).filter(x => x.email);

        const dormant = profilePage.filter(p => { const u = p.updated_date ? new Date(p.updated_date) : null; return u && u < dormantCutoff; })
          .map(p => ({ userId: p.created_by_id, username: p.username, email: emailById.get(p.created_by_id) })).filter(x => x.email);

        const posterIds = new Set(vibeAgg.map(r => r.created_by_id));
        const trialNotPosted = (trialRes?.claims || []).filter(c => c.status === "active" && !posterIds.has(c.user_id))
          .map(c => ({ userId: c.user_id, username: c.username, email: emailById.get(c.user_id) })).filter(x => x.email);

        setSegments({ topPosters, dormant, trialNotPosted });
      } catch { setSegments({ topPosters: [], dormant: [], trialNotPosted: [] }); }
      setLoading(false);
    })();
  }, []);

  const copy = (key, rows) => {
    const text = rows.map(r => `${r.username || "—"}, ${r.email}`).join(", ");
    navigator.clipboard.writeText(text).then(() => { setCopied(key); toast({ title: `Copied ${rows.length} contacts` }); setTimeout(() => setCopied(null), 2000); });
  };

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;

  const cards = [
    { key: "topPosters", title: "Top posters this week", icon: TrendingUp, desc: "Members who posted the most vibes in the last 7 days", rows: segments.topPosters },
    { key: "dormant", title: "Dormant 14+ days", icon: Moon, desc: "Members who haven't updated their profile in 14+ days", rows: segments.dormant },
    { key: "trialNotPosted", title: "Trial users not yet posted", icon: VideoOff, desc: "Active trial members who haven't posted a vibe yet", rows: segments.trialNotPosted },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Marketing Segments</h1>
        <p className="text-sm text-white/50 mt-1">Saved segment views with copy-list buttons for email blasts.</p>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        {cards.map(s => (
          <div key={s.key} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2"><s.icon className="h-4 w-4 text-fuchsia-400" /><h2 className="font-semibold text-sm">{s.title}</h2></div>
              <span className="text-xs text-white/40">{s.rows.length}</span>
            </div>
            <p className="text-xs text-white/50 mb-3">{s.desc}</p>
            <div className="flex-1 min-h-0 max-h-64 overflow-y-auto space-y-1 mb-3">
              {s.rows.length === 0 ? <p className="text-xs text-white/30 py-4 text-center">No members in this segment.</p>
                : s.rows.slice(0, 50).map((r, i) => <div key={i} className="text-xs text-white/60 truncate">@{r.username || "—"} <span className="text-white/30">{r.email}</span></div>)}
              {s.rows.length > 50 && <p className="text-[10px] text-white/30 pt-1">+{s.rows.length - 50} more…</p>}
            </div>
            <button onClick={() => copy(s.key, s.rows)} disabled={s.rows.length === 0} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-40">
              {copied === s.key ? <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> Copied</span> : <span className="inline-flex items-center gap-2"><Copy className="h-3.5 w-3.5" /> Copy list</span>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}