import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useNoindex from "@/hooks/useNoindex";

export default function BBEnter() {
  useNoindex();
  const [status, setStatus] = useState(null);
  const [mine, setMine] = useState([]);
  const [roundId, setRoundId] = useState("");
  const [cityKey, setCityKey] = useState("");
  const [bio, setBio] = useState("");
  const [consent, setConsent] = useState(false);
  const [publicity, setPublicity] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  const load = () => {
    base44.functions.invoke("getCompetitionStatus", {}).then((r) => {
      setStatus(r.data);
      const rounds = (r.data && r.data.active_rounds) || [];
      const entryRounds = rounds.filter((x) => x.round_type === "city" || x.round_type === "state_final");
      if (entryRounds[0]) setRoundId(entryRounds[0].id);
    });
    base44.functions.invoke("manageCompetitionEntry", { action: "getMine" }).then((r) => setMine(r.data.entries || []));
  };
  useEffect(load, []);

  const cities = (status && status.states && status.states[0] && status.states[0].cities) || [];
  const rounds = ((status && status.active_rounds) || []).filter((r) => r.status === "entry_open");

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setOk(false);
    if (!consent) { setErr("You must opt in to competition visibility to enter."); return; }
    if (!roundId) { setErr("No round is open for entry right now."); return; }
    if (!cityKey) { setErr("Select your city."); return; }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("manageCompetitionEntry", {
        action: "create", round_id: roundId, city_key: cityKey, contest_bio: bio,
        competition_consent: consent, publicity_consent: publicity,
      });
      if (res.status >= 400) setErr(res.data.error || "Could not submit entry.");
      else { setOk(true); load(); }
    } catch (e2) { setErr(e2.message || "Could not submit entry."); }
    setBusy(false);
  };

  const withdraw = async (id) => {
    if (!confirm("Withdraw this entry?")) return;
    await base44.functions.invoke("manageCompetitionEntry", { action: "withdraw", entry_id: id });
    load();
  };

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-xl px-5 py-12">
        <Link to="/baddest-baddie" className="flex items-center gap-2 text-bl-pink">
          <Crown className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[.2em]">Baddest Baddie</span>
        </Link>
        <h1 className="mt-5 text-3xl font-extrabold">Enter your city</h1>
        <p className="mt-2 text-sm text-bl-ivory/65">
          Use your existing BaddieLink identity. Only the fields you consent to are shown publicly; your private phone,
          email and profile content are never exposed.
        </p>

        {!status || !status.enabled ? (
          <div className="mt-8 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6 text-sm text-bl-ivory/65">
            Entry is not open. Competition is in development.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-bl-ivory/60">Round</label>
              <select value={roundId} onChange={(e) => setRoundId(e.target.value)} className="mt-2 w-full rounded-xl border border-bl-ivory/20 bg-bl-panel px-4 py-3 text-sm">
                {rounds.length === 0 && <option>No entry-open rounds</option>}
                {rounds.map((r) => <option key={r.id} value={r.id}>{r.title || `${r.city_name || r.state_name}`}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-bl-ivory/60">Your city</label>
              <select value={cityKey} onChange={(e) => setCityKey(e.target.value)} className="mt-2 w-full rounded-xl border border-bl-ivory/20 bg-bl-panel px-4 py-3 text-sm">
                <option value="">Select a city</option>
                {cities.map((c) => <option key={c.city_key} value={c.city_key}>{c.city_name}, {c.state_code}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-bl-ivory/60">Contest bio (optional)</label>
              <textarea maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
                className="mt-2 w-full rounded-xl border border-bl-ivory/20 bg-bl-panel px-4 py-3 text-sm" placeholder="A short line for the contest page" />
            </div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--bl-pink))]" />
              <span>I opt in to competition visibility. My display name, photo, city and contest bio may appear on the public contest leaderboard.</span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={publicity} onChange={(e) => setPublicity(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--bl-pink))]" />
              <span>I consent to publicity use if I advance or win (optional).</span>
            </label>
            {err && <p className="text-sm text-red-400">{err}</p>}
            {ok && <p className="flex items-center gap-2 text-sm text-green-400"><CheckCircle2 className="h-4 w-4" /> Entry submitted for review.</p>}
            <button type="submit" disabled={busy || !consent} className="w-full rounded-full bg-bl-pink py-3 text-sm font-bold text-bl-ink disabled:opacity-50">
              {busy ? "Submitting…" : "Submit entry"}
            </button>
          </form>
        )}

        <div className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-bl-ivory/60">Your entries</h2>
          {mine.length === 0 ? <p className="mt-3 text-sm text-bl-ivory/45">No entries yet.</p> : (
            <ul className="mt-3 space-y-2">
              {mine.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-xl border border-bl-ivory/15 bg-bl-panel px-4 py-3 text-sm">
                  <span>{m.city_name}, {m.state_code} — <span className="text-bl-ivory/60">{m.status}</span></span>
                  {m.status !== "withdrawn" && <button onClick={() => withdraw(m.id)} className="text-xs text-bl-pink">Withdraw</button>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}