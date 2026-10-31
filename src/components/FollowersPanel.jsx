import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import useMobileRefresh from "@/hooks/useMobileRefresh";
import { Loader2, Heart } from "lucide-react";

// Dashboard panel: shows the profile owner's total follower count and a list of
// recent followers (name + follow date). Backed by the listFollowers function,
// which is owner/admin gated server-side.
export default function FollowersPanel({ profile }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useMobileRefresh(async () => {
    const res = await base44.functions.invoke("listFollowers", { profile_id: profile.id });
    setData(res.data);
  }, !!profile?.id);

  useEffect(() => {
    let cancelled = false;
    base44.functions.invoke("listFollowers", { profile_id: profile.id })
      .then((res) => { if (!cancelled) setData(res.data); })
      .catch(() => { if (!cancelled) setData({ followers: [], count: 0 }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [profile.id]);

  if (loading) return <div className="grid place-items-center py-10"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;

  const followers = data?.followers || [];
  const count = data?.count || 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-r from-fuchsia-500/10 to-pink-500/10 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-fuchsia-500/20 grid place-items-center"><Heart className="h-6 w-6 text-fuchsia-300" /></div>
          <div>
            <p className="text-3xl font-bold leading-none">{count}</p>
            <p className="mt-1 text-sm text-white/50">Total followers</p>
          </div>
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-white/70">Follower list</p>
        {followers.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-sm text-white/40">No followers yet. Share your profile to grow your audience.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {followers.map((f) => (
              <div key={f.follower_user_id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-sm font-bold text-white shrink-0">
                  {(f.name || "?")[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{f.name}</p>
                  <p className="truncate text-xs text-white/40">{f.created_date ? new Date(f.created_date).toLocaleDateString() : ""}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}