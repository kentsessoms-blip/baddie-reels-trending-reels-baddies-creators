import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Crown, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useNoindex from "@/hooks/useNoindex";

export default function BBLeaderboard() {
  useNoindex();
  const { roundId } = useParams();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    base44.functions.invoke("getCompetitionLeaderboard", { round_id: roundId, page, limit: 25 })
      .then((r) => setData(r.data)).catch(() => setData(null));
  }, [roundId, page]);

  const entries = (data && data.entries) || [];
  const round = data && data.round;

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-2xl px-5 py-12">
        <Link to="/baddest-baddie" className="flex items-center gap-2 text-bl-pink">
          <Crown className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[.2em]">Baddest Baddie</span>
        </Link>
        <h1 className="mt-5 text-3xl font-extrabold">{round ? (round.title || `${round.city_name || round.state_name}`) : "Leaderboard"}</h1>
        {round && <p className="mt-1 text-sm text-bl-ivory/55">{round.city_name ? `${round.city_name}, ${round.state_code}` : round.state_name}</p>}

        {data && data.voting_open && (
          <Link to={`/baddest-baddie/vote/${roundId}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-bl-pink px-5 py-2.5 text-sm font-bold text-bl-ink">
            Vote in this round <ArrowRight className="h-4 w-4" />
          </Link>
        )}

        <ol className="mt-8 space-y-2">
          {entries.length === 0 && <li className="text-sm text-bl-ivory/45">No ranked entries yet.</li>}
          {entries.map((e) => (
            <li key={e.id}>
              <Link to={`/baddest-baddie/entry/${e.id}`} className="flex items-center gap-3 rounded-2xl border border-bl-ivory/12 bg-bl-panel p-4 hover:border-bl-pink">
                <span className="w-7 text-center font-extrabold text-bl-pink">{e.rank_position}</span>
                {e.photo_url ? <img src={e.photo_url} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="h-11 w-11 rounded-full bg-bl-ink" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{e.display_name}</p>
                  <p className="text-xs text-bl-ivory/55">{e.city_name}, {e.state_code}</p>
                </div>
                <span className="text-sm font-bold text-bl-ivory/80">{e.public_vote_count} votes</span>
              </Link>
            </li>
          ))}
        </ol>

        {data && data.has_more && (
          <button onClick={() => setPage((p) => p + 1)} className="mt-6 w-full rounded-full border border-bl-ivory/20 py-3 text-sm font-bold hover:border-bl-pink">
            Load more
          </button>
        )}
      </div>
    </div>
  );
}