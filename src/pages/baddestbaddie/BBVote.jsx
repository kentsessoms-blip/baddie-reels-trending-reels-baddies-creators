import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Crown, Phone, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useNoindex from "@/hooks/useNoindex";

export default function BBVote() {
  useNoindex();
  const { roundId } = useParams();
  const [board, setBoard] = useState(null);
  const [selected, setSelected] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState("pick");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [testCode, setTestCode] = useState("");

  useEffect(() => {
    base44.functions.invoke("getCompetitionLeaderboard", { round_id: roundId, limit: 25 })
      .then((r) => setBoard(r.data)).catch(() => setBoard(null));
  }, [roundId]);

  const votingOpen = board && board.voting_open;
  const entries = (board && board.entries) || [];

  const requestCode = async () => {
    setErr(""); setTestCode("");
    if (!selected) { setErr("Pick an entry to vote for first."); return; }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("requestVoteCode", { round_id: roundId, phone });
      if (res.status >= 400) { setErr(res.data.error || "Could not send code."); }
      else { setStage("verify"); if (res.data.test_code) setTestCode(res.data.test_code); }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const cast = async () => {
    setErr("");
    setBusy(true);
    try {
      const res = await base44.functions.invoke("castCompetitionBallot", {
        round_id: roundId, entry_id: selected, code, idempotency_key: `${roundId}:${selected}`,
      });
      if (res.status >= 400) setErr(res.data.error || "Vote failed.");
      else setStage("done");
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  let body;
  if (!board) {
    body = <p className="mt-8 text-bl-ivory/50">Loading…</p>;
  } else if (!votingOpen) {
    body = <div className="mt-8 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6 text-sm text-bl-ivory/65">Voting is not open for this round.</div>;
  } else if (stage === "done") {
    body = (
      <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-8 text-center">
        <ShieldCheck className="h-10 w-10 text-bl-pink" />
        <p className="text-lg font-bold">Vote recorded</p>
        <p className="text-sm text-bl-ivory/60">Your verified ballot was counted.</p>
        <Link to={`/baddest-baddie/leaderboard/${roundId}`} className="mt-2 text-sm text-bl-pink">View leaderboard</Link>
      </div>
    );
  } else if (stage === "verify") {
    body = (
      <div className="mt-8 space-y-4">
        {testCode && <p className="rounded-xl border border-dashed border-bl-pink/50 bg-bl-panel p-3 text-xs text-bl-pink">Test mode code: <b>{testCode}</b></p>}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-bl-ivory/60">6-digit code</label>
          <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric"
            className="mt-2 w-full rounded-xl border border-bl-ivory/20 bg-bl-panel px-4 py-3 text-center text-2xl tracking-[.5em]" />
        </div>
        {err && <p className="text-sm text-red-400">{err}</p>}
        <button onClick={cast} disabled={busy || code.length !== 6} className="w-full rounded-full bg-bl-pink py-3 text-sm font-bold text-bl-ink disabled:opacity-50">
          {busy ? "Verifying…" : "Cast vote"}
        </button>
        <button onClick={() => setStage("pick")} className="w-full text-xs text-bl-ivory/50">Back</button>
      </div>
    );
  } else {
    body = (
      <div className="mt-8 space-y-3">
        {entries.map((e) => (
          <button key={e.id} onClick={() => setSelected(e.id)}
            className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${selected === e.id ? "border-bl-pink" : "border-bl-ivory/15"}`}>
            {e.photo_url ? <img src={e.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" /> : <div className="h-12 w-12 rounded-full bg-bl-panel" />}
            <div>
              <p className="font-bold">{e.display_name}</p>
              <p className="text-xs text-bl-ivory/55">{e.city_name}, {e.state_code}</p>
            </div>
          </button>
        ))}
        <div className="pt-2">
          <label className="text-xs font-bold uppercase tracking-wider text-bl-ivory/60">Phone for verification</label>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-bl-ivory/20 bg-bl-panel px-4">
            <Phone className="h-4 w-4 text-bl-ivory/50" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="(555) 555-5555"
              className="w-full bg-transparent py-3 text-sm outline-none" />
          </div>
        </div>
        {err && <p className="text-sm text-red-400">{err}</p>}
        <button onClick={requestCode} disabled={busy || !selected || !phone} className="w-full rounded-full bg-bl-pink py-3 text-sm font-bold text-bl-ink disabled:opacity-50">
          {busy ? "Sending…" : "Send verification code"}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-md px-5 py-12">
        <Link to="/baddest-baddie" className="flex items-center gap-2 text-bl-pink">
          <Crown className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[.2em]">Baddest Baddie</span>
        </Link>
        <h1 className="mt-5 text-3xl font-extrabold">Vote</h1>
        <p className="mt-2 text-sm text-bl-ivory/65">
          Voting is free. One ballot per verified identity per round. A phone code is an abuse deterrent, not proof of
          a unique human.
        </p>
        {body}
      </div>
    </div>
  );
}