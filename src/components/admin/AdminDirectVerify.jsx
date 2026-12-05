import React, { useEffect, useState } from "react";
import { BadgeCheck, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

// Grant or remove the verified badge on a creator directly, for creators the
// owner has already checked. The same badge then shows on their profile, their
// reel cards and every search result that names them.
export default function AdminDirectVerify() {
  const [profiles, setProfiles] = useState(null);
  const [busy, setBusy] = useState(null);
  const [term, setTerm] = useState("");

  useEffect(() => {
    base44.entities.BaddieProfile.filter({}, "-created_date", 200)
      .then((page) => setProfiles(page.items || []))
      .catch(() => setProfiles([]));
  }, []);

  const setBadge = async (profile, verified) => {
    setBusy(profile.id);
    try {
      await base44.functions.invoke("adminSetVerification", { profile_id: profile.id, verified });
      setProfiles((list) => list.map((p) => (p.id === profile.id ? { ...p, verified } : p)));
      toast({ title: verified ? `@${profile.username} is now verified` : `Badge removed from @${profile.username}` });
    } catch (e) {
      toast({ title: e.response?.data?.error || "Failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const needle = term.trim().toLowerCase();
  const shown = (profiles || []).filter((p) =>
    !needle || [p.username, p.display_name].filter(Boolean).join(" ").toLowerCase().includes(needle)
  );

  return (
    <section className="mt-10 border-t border-white/10 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <BadgeCheck className="w-4 h-4 text-fuchsia-400" /> Verify creators directly
          </h3>
          <p className="text-xs text-white/40 mt-1">
            Only grant the badge to a creator whose identity you have checked. It shows on their profile and in
            search results.
          </p>
        </div>
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Find a creator"
          className="w-full sm:w-56 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-500/40 focus:outline-none"
        />
      </div>

      {profiles === null ? (
        <div className="grid place-items-center py-10"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : shown.length === 0 ? (
        <p className="text-white/40 text-sm py-8 text-center">No creator matches that search.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/5">
          {shown.map((profile) => (
            <li key={profile.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold flex items-center gap-2 truncate">
                  {profile.display_name || `@${profile.username}`}
                  {profile.verified && <BadgeCheck className="w-4 h-4 text-fuchsia-400" aria-label="Verified creator" />}
                </p>
                <p className="text-xs text-white/40 truncate">
                  @{profile.username} · {profile.visibility || "paused"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBadge(profile, !profile.verified)}
                disabled={busy === profile.id}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border disabled:opacity-50 ${
                  profile.verified
                    ? "bg-red-500/15 text-red-300 border-red-500/30 hover:bg-red-500/25"
                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                }`}
              >
                {profile.verified ? <ShieldOff className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                {profile.verified ? "Remove badge" : "Verify"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}