import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Crown, MapPin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useNoindex from "@/hooks/useNoindex";

export default function BBEntry() {
  useNoindex();
  const { entryId } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    base44.functions.invoke("getCompetitionEntry", { entry_id: entryId })
      .then((r) => { if (r.status >= 400) setErr(r.data.error); else setData(r.data); })
      .catch((e) => setErr(e.message));
  }, [entryId]);

  const e = data && data.entry;
  const round = data && data.round;

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-lg px-5 py-12">
        <Link to={round ? `/baddest-baddie/leaderboard/${round.id}` : "/baddest-baddie"} className="flex items-center gap-2 text-bl-pink">
          <Crown className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[.2em]">Baddest Baddie</span>
        </Link>
        {err ? (
          <p className="mt-8 text-sm text-bl-ivory/60">{err}</p>
        ) : !data ? (
          <p className="mt-8 text-bl-ivory/50">Loading…</p>
        ) : (
          <div className="mt-6">
            {e.photo_url && <img src={e.photo_url} alt="" className="h-28 w-28 rounded-full object-cover" />}
            <h1 className="mt-4 text-3xl font-extrabold">{e.display_name}</h1>
            {e.city_name && <p className="mt-1 flex items-center gap-1 text-sm text-bl-ivory/60"><MapPin className="h-3 w-3" /> {e.city_name}, {e.state_code}</p>}
            {e.contest_bio && <p className="mt-4 text-bl-ivory/75">{e.contest_bio}</p>}
            <div className="mt-6 flex gap-6 text-sm">
              <span><b className="text-bl-pink">{e.public_vote_count}</b> verified votes</span>
              <span><b className="text-bl-pink">{e.combined_score}</b> combined score</span>
            </div>
            {round && round.public_vote_enabled && (
              <Link to={`/baddest-baddie/vote/${round.id}`} className="mt-6 inline-flex rounded-full bg-bl-pink px-5 py-2.5 text-sm font-bold text-bl-ink">
                Vote in this round
              </Link>
            )}
            <p className="mt-8 text-xs text-bl-ivory/40">Only fields this entrant consented to are shown. No private contact details are exposed.</p>
          </div>
        )}
      </div>
    </div>
  );
}