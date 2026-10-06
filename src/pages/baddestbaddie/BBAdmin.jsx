import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, ShieldAlert } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useNoindex from "@/hooks/useNoindex";

const NC_CITIES = [
  { city_key: "charlotte", city_name: "Charlotte" },
  { city_key: "raleigh", city_name: "Raleigh" },
  { city_key: "durham", city_name: "Durham" },
  { city_key: "fayetteville", city_name: "Fayetteville" },
  { city_key: "greenville", city_name: "Greenville" },
  { city_key: "wilmington", city_name: "Wilmington" },
];

export default function BBAdmin() {
  useNoindex();
  const [data, setData] = useState(null);
  const [judges, setJudges] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [audit, setAudit] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => {
    base44.functions.invoke("manageCompetitionAdmin", { action: "config.get" })
      .then((r) => setData(r.data)).catch(() => {});
    base44.functions.invoke("manageCompetitionAdmin", { action: "judges.list" })
      .then((r) => setJudges(r.data.judges || []));
    base44.functions.invoke("manageCompetitionAdmin", { action: "appeals.list" })
      .then((r) => setAppeals(r.data.appeals || []));
    base44.functions.invoke("manageCompetitionAdmin", { action: "audit.list", limit: 25 })
      .then((r) => setAudit(r.data.events || []));
  };
  useEffect(load, []);

  const config = data && data.config;
  const rounds = (data && data.rounds) || [];

  const call = async (payload, label) => {
    setBusy(true); setMsg("");
    try {
      const res = await base44.functions.invoke("manageCompetitionAdmin", payload);
      if (res.status >= 400) setMsg(`Error: ${res.data.error}`);
      else { setMsg(`${label} — done.`); load(); }
    } catch (e) { setMsg(`Error: ${e.message}`); }
    setBusy(false);
  };

  const [newRound, setNewRound] = useState({ round_type: "city", city_key: "charlotte", title: "" });
  const [newJudge, setNewJudge] = useState({ judge_user_id: "", judge_email: "", scope_type: "global" });
  const [cfg, setCfg] = useState({});

  useEffect(() => { if (config) setCfg({ ...config }); }, [config]);

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory font-body">
      <div className="mx-auto max-w-3xl px-5 py-12">
        <Link to="/baddest-baddie" className="flex items-center gap-2 text-bl-pink">
          <Crown className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[.2em]">Baddest Baddie</span>
        </Link>
        <h1 className="mt-5 text-3xl font-extrabold">Admin draft</h1>
        <p className="mt-2 flex items-start gap-2 text-sm text-bl-ivory/65">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-bl-pink" />
          Everything here is a draft. Launch, voting, judging and awards stay disabled until legal review is complete and the owner authorizes launch. No automatic prize purchase or winner payment.
        </p>
        {msg && <p className="mt-4 rounded-xl border border-bl-ivory/15 bg-bl-panel p-3 text-sm">{msg}</p>}

        {/* Config */}
        <section className="mt-10 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Competition config</h2>
          {!cfg.id ? <p className="mt-2 text-sm text-bl-ivory/50">Loading…</p> : (
            <div className="mt-4 space-y-4 text-sm">
              <label className="flex items-center justify-between">
                <span>Competition enabled (master switch)</span>
                <input type="checkbox" checked={!!cfg.competition_enabled} onChange={(e) => setCfg({ ...cfg, competition_enabled: e.target.checked })} className="h-4 w-4 accent-[hsl(var(--bl-pink))]" />
              </label>
              <label className="flex items-center justify-between">
                <span>Test mode (returns codes to tester)</span>
                <input type="checkbox" checked={!!cfg.test_mode} onChange={(e) => setCfg({ ...cfg, test_mode: e.target.checked })} className="h-4 w-4 accent-[hsl(var(--bl-pink))]" />
              </label>
              <div>
                <label className="text-xs uppercase tracking-wider text-bl-ivory/60">Phone verification provider</label>
                <select value={cfg.phone_verification_provider || "none"} onChange={(e) => setCfg({ ...cfg, phone_verification_provider: e.target.value })} className="mt-1 w-full rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2">
                  <option value="none">none (voting unavailable)</option>
                  <option value="telnyx">telnyx (requires credentials)</option>
                  <option value="test">test (QA only)</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-bl-ivory/60">Legal review status</label>
                <select value={cfg.legal_review_status || "none"} onChange={(e) => setCfg({ ...cfg, legal_review_status: e.target.value })} className="mt-1 w-full rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2">
                  <option value="none">none</option><option value="pending">pending</option><option value="complete">complete</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-bl-ivory/60">Legal review / approval evidence</label>
                <textarea value={cfg.legal_review_evidence || ""} onChange={(e) => setCfg({ ...cfg, legal_review_evidence: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2" placeholder="Record actual approval evidence here when provided." />
              </div>
              <button disabled={busy} onClick={() => call({ action: "config.update", ...cfg }, "Config saved")} className="rounded-full bg-bl-pink px-5 py-2.5 text-sm font-bold text-bl-ink">Save config</button>
            </div>
          )}
        </section>

        {/* Proposed $5 campaign (draft, not launched) */}
        <section className="mt-6 rounded-2xl border border-dashed border-bl-pink/40 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Proposed $5 campaign + state iPhone prize (DRAFT)</h2>
          <p className="mt-2 text-sm text-bl-ivory/65">{config ? config.proposed_membership_price_note : ""}</p>
          <p className="mt-2 text-xs text-bl-ivory/45">Paid-entry gating is never enabled by this system. Legality of a membership-required prize competition is unresolved. No raffle, no random winners, no guaranteed iPhone advertising, no changes to Premium/Stripe prices.</p>
        </section>

        {/* Rounds */}
        <section className="mt-6 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Rounds</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {rounds.length === 0 && <li className="text-bl-ivory/45">No rounds yet.</li>}
            {rounds.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl border border-bl-ivory/10 bg-bl-ink px-4 py-3">
                <div>
                  <p className="font-bold">{r.title || r.round_key}</p>
                  <p className="text-xs text-bl-ivory/55">{r.round_type} · {r.city_name || r.state_name || "—"} · status: {r.status} · launch: {r.launch_authorized ? "authorized" : "draft"}</p>
                </div>
                <div className="flex gap-2">
                  {r.launch_authorized ? (
                    <button onClick={() => call({ action: "round.setLaunch", round_id: r.id, authorize: false }, "Unlaunched round")} className="text-xs text-red-400">Unlaunch</button>
                  ) : (
                    <button onClick={() => call({ action: "round.setLaunch", round_id: r.id, authorize: true }, "Launch authorized")} className="text-xs text-bl-pink">Authorize launch</button>
                  )}
                  <button onClick={() => call({ action: "results.recompute", round_id: r.id }, "Recomputed results")} className="text-xs text-bl-ivory/60">Recompute</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-3 border-t border-bl-ivory/10 pt-5 text-sm">
            <p className="font-bold">Create round</p>
            <div className="grid grid-cols-2 gap-3">
              <select value={newRound.round_type} onChange={(e) => setNewRound({ ...newRound, round_type: e.target.value })} className="rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2">
                <option value="city">city</option><option value="state_final">state_final</option><option value="national">national</option>
              </select>
              {newRound.round_type === "city" && (
                <select value={newRound.city_key} onChange={(e) => setNewRound({ ...newRound, city_key: e.target.value })} className="rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2">
                  {NC_CITIES.map((c) => <option key={c.city_key} value={c.city_key}>{c.city_name}</option>)}
                </select>
              )}
            </div>
            <input value={newRound.title} onChange={(e) => setNewRound({ ...newRound, title: e.target.value })} placeholder="Title" className="w-full rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2" />
            <button disabled={busy} onClick={() => {
              const city = NC_CITIES.find((c) => c.city_key === newRound.city_key);
              call({ action: "round.create", round_type: newRound.round_type, round_key: `nc-${newRound.city_key}-2026`, title: newRound.title || `${city ? city.city_name : "Round"} 2026`, state_code: "NC", state_name: "North Carolina", city_key: newRound.round_type === "city" ? newRound.city_key : "", city_name: newRound.round_type === "city" ? (city && city.city_name) || "" : "", advancement_count: 3 }, "Round created");
            }} className="rounded-full bg-bl-pink px-5 py-2.5 text-sm font-bold text-bl-ink">Create round</button>
          </div>
        </section>

        {/* Judges */}
        <section className="mt-6 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Judges</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {judges.length === 0 && <li className="text-bl-ivory/45">No judges assigned.</li>}
            {judges.map((j) => (
              <li key={j.id} className="flex items-center justify-between rounded-xl border border-bl-ivory/10 bg-bl-ink px-4 py-3">
                <span>{j.judge_email || j.judge_user_id} · {j.scope_type} · {j.status}</span>
                {j.status === "active" && <button onClick={() => call({ action: "judge.revoke", judge_id: j.id }, "Judge revoked")} className="text-xs text-red-400">Revoke</button>}
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-bl-ivory/10 pt-5 text-sm">
            <input value={newJudge.judge_email} onChange={(e) => setNewJudge({ ...newJudge, judge_email: e.target.value })} placeholder="Judge email" className="rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2" />
            <select value={newJudge.scope_type} onChange={(e) => setNewJudge({ ...newJudge, scope_type: e.target.value })} className="rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 py-2">
              <option value="global">global</option><option value="state">state</option><option value="round">round</option>
            </select>
            <button disabled={busy} onClick={() => call({ action: "judge.assign", judge_user_id: newJudge.judge_email, judge_email: newJudge.judge_email, scope_type: newJudge.scope_type, scope_state_code: newJudge.scope_type === "state" ? "NC" : "" }, "Judge assigned")} className="col-span-2 rounded-full bg-bl-pink px-5 py-2.5 text-sm font-bold text-bl-ink">Assign judge</button>
          </div>
        </section>

        {/* Appeals */}
        <section className="mt-6 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Appeals / fraud review</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {appeals.length === 0 && <li className="text-bl-ivory/45">No appeals.</li>}
            {appeals.map((a) => (
              <li key={a.id} className="rounded-xl border border-bl-ivory/10 bg-bl-ink px-4 py-3">
                <p className="text-xs text-bl-ivory/55">{a.appeal_type} · {a.status}</p>
                <p className="mt-1">{a.reason}</p>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => call({ action: "appeal.resolve", appeal_id: a.id, status: "resolved_uphold" }, "Appeal upheld")} className="text-xs text-bl-ivory/60">Uphold</button>
                  <button onClick={() => call({ action: "appeal.resolve", appeal_id: a.id, status: "resolved_overturn", ballot_id: a.ballot_id }, "Appeal overturned")} className="text-xs text-bl-pink">Overturn</button>
                  <button onClick={() => call({ action: "appeal.resolve", appeal_id: a.id, status: "rejected" }, "Appeal rejected")} className="text-xs text-red-400">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Audit */}
        <section className="mt-6 rounded-2xl border border-bl-ivory/15 bg-bl-panel p-6">
          <h2 className="text-lg font-bold">Audit trail</h2>
          <ul className="mt-4 max-h-72 space-y-1 overflow-y-auto text-xs text-bl-ivory/60">
            {audit.map((a) => <li key={a.id}>{new Date(a.created_date).toLocaleString()} · {a.action} · {a.outcome} · {a.detail}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}