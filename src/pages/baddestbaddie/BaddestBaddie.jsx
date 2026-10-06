import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, MapPin, ArrowRight, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import useNoindex from "@/hooks/useNoindex";

export default function BaddestBaddie() {
  useNoindex();
  const { isAuthenticated, user } = useAuth();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke("getCompetitionStatus", {})
      .then((res) => setStatus(res.data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, []);

  const enabled = status && status.enabled;
  const rounds = (status && status.active_rounds) || [];

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="flex items-center gap-3 text-bl-pink">
          <Crown className="h-7 w-7" />
          <span className="text-xs font-bold uppercase tracking-[.22em]">Baddest Baddie</span>
        </div>
        <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          The city-to-state <span className="text-bl-pink">competition.</span>
        </h1>
        <p className="mt-4 max-w-xl text-bl-ivory/70">
          Real BaddieLink members represent their city. Verified public votes plus judged scores decide who advances.
          North Carolina pilots first: Charlotte, Raleigh, Durham, Fayetteville, Greenville and Wilmington.
        </p>

        {loading ? (
          <p className="mt-10 text-bl-ivory/50">Loading…</p>
        ) : !enabled ? (
          <div className="mt-10 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-7">
            <p className="text-lg font-bold">Competition in development</p>
            <p className="mt-2 text-sm text-bl-ivory/65">
              Entry, voting and awards are disabled until rules, scoring, eligibility, age safeguards, verified prize
              funding and jurisdiction-specific legal review are complete and the owner authorizes launch.
            </p>
            <p className="mt-4 text-xs text-bl-ivory/45">
              No live competition, entrants, scores or winners are shown here. Jasmine is an AI assistant, not a
              contestant or member endorsement.
            </p>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            {rounds.length === 0 && <p className="text-bl-ivory/60">No active rounds right now.</p>}
            {rounds.map((r) => (
              <Link
                key={r.id}
                to={`/baddest-baddie/leaderboard/${r.id}`}
                className="flex items-center justify-between rounded-2xl border border-bl-ivory/15 bg-bl-panel p-5 transition-colors hover:border-bl-pink"
              >
                <div>
                  <p className="font-bold">{r.title || `${r.city_name || r.state_name || "Round"}`}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-bl-ivory/55">
                    <MapPin className="h-3 w-3" /> {r.city_name ? `${r.city_name}, ${r.state_code}` : r.state_name}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-bl-pink" />
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          {isAuthenticated ? (
            <Link to="/baddest-baddie/enter" className="inline-flex items-center rounded-full bg-bl-pink px-6 py-3 text-sm font-bold text-bl-ink hover:opacity-90">
              Enter my city
            </Link>
          ) : (
            <Link to="/register" className="inline-flex items-center rounded-full bg-bl-pink px-6 py-3 text-sm font-bold text-bl-ink hover:opacity-90">
              Create a BaddieLink to enter
            </Link>
          )}
          {user && user.role === "admin" && (
            <Link to="/admin/baddest-baddie" className="inline-flex items-center gap-2 rounded-full border border-bl-ivory/25 px-6 py-3 text-sm font-bold hover:border-bl-pink">
              <ShieldCheck className="h-4 w-4" /> Admin draft
            </Link>
          )}
        </div>

        <p className="mt-10 text-xs text-bl-ivory/40">
          Voting is free and never requires Premium. This page is noindexed and never added to sitemaps.
        </p>
      </div>
    </div>
  );
}