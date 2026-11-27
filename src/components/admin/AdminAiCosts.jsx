import React, { useEffect, useState } from 'react';
import { Loader2, DollarSign, ShieldAlert, Users, Flag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { callAiFn } from '@/lib/aiClient';

// AI cost dashboard. Token numbers are ESTIMATES derived from prompt/response
// length (the model call returns no usage object) — labelled as such so nobody
// mistakes them for billed figures.
export default function AdminAiCosts() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(true);

  const load = async () => {
    setBusy(true);
    const res = await callAiFn('adminBaddieAi', { action: 'overview' });
    setBusy(false);
    if (!res.ok) {
      toast({ title: res.message || 'Could not load AI costs', variant: 'destructive' });
      return;
    }
    setData(res.data);
  };

  useEffect(() => { load(); }, []);

  const restore = async (userId) => {
    const res = await callAiFn('adminBaddieAi', { action: 'set_member_state', user_id: userId, decision: 'restore' });
    toast(res.ok ? { title: 'AI access restored' } : { title: res.message || 'Failed', variant: 'destructive' });
    load();
  };

  if (busy && !data) return <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  if (!data) return null;

  const stats = [
    { label: 'AI actions this month', value: data.totals?.events ?? 0, icon: DollarSign },
    { label: 'Est. tokens', value: data.totals?.tokens_est ?? 0, icon: DollarSign },
    { label: 'Blocked', value: data.totals?.blocked ?? 0, icon: ShieldAlert },
    { label: 'Flagged', value: data.totals?.flagged ?? 0, icon: Flag },
    { label: 'Open flags', value: data.totals?.open_flags ?? 0, icon: Flag },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-white/40">{s.label}</p>
            <p className="mt-1 text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-white/40">Token counts are estimates from prompt and response length, not billed usage. Month: {data.month_key}.</p>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold">Estimated tokens per day (last 14 days)</h3>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.by_day || []}>
              <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#374151" />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#374151" width={44} />
              <Tooltip contentStyle={{ background: '#0b0b12', border: '1px solid #ffffff20', borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="tokens_est" fill="#e879f9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold">By feature</h3>
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="text-left text-[10px] uppercase tracking-wider text-white/40">
              <tr><th className="py-2">Feature</th><th className="py-2">Actions</th><th className="py-2">Est. tokens</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(data.by_feature || []).map((r) => (
                <tr key={r.feature}><td className="py-2">{r.feature}</td><td className="py-2">{r.events}</td><td className="py-2">{r.tokens_est}</td></tr>
              ))}
              {(data.by_feature || []).length === 0 && <tr><td colSpan={3} className="py-4 text-center text-white/40">No AI usage recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-3 space-y-2 md:hidden">
          {(data.by_feature || []).map((r) => (
            <div key={r.feature} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-sm font-medium">{r.feature}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-white/45">Actions</dt><dd>{r.events}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Est. tokens</dt><dd>{r.tokens_est}</dd></div>
              </dl>
            </div>
          ))}
          {(data.by_feature || []).length === 0 && <p className="rounded-xl border border-white/10 px-4 py-6 text-center text-sm text-white/40">No AI usage recorded yet.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="flex items-center gap-2 font-semibold"><Users className="w-4 h-4 text-fuchsia-400" /> Per member, per day</h3>
        <div className="mt-3 hidden max-h-80 overflow-y-auto md:block">
          <table className="w-full text-sm">
            <thead className="text-left text-[10px] uppercase tracking-wider text-white/40">
              <tr><th className="py-2">Member</th><th className="py-2">Day</th><th className="py-2">Actions</th><th className="py-2">Est. tokens</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(data.per_member_day || []).map((r, i) => (
                <tr key={`${r.user_id}-${r.day}-${i}`}>
                  <td className="py-2 text-xs">{r.email || r.user_id}</td>
                  <td className="py-2 text-xs text-white/60">{r.day}</td>
                  <td className="py-2 text-xs">{r.events}</td>
                  <td className="py-2 text-xs">{r.tokens_est}</td>
                </tr>
              ))}
              {(data.per_member_day || []).length === 0 && <tr><td colSpan={4} className="py-4 text-center text-white/40">Nothing yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-3 max-h-80 space-y-2 overflow-y-auto md:hidden">
          {(data.per_member_day || []).map((r, i) => (
            <div key={`m-${r.user_id}-${r.day}-${i}`} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="truncate text-sm font-medium">{r.email || r.user_id}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-white/45">Day</dt><dd className="text-white/70">{r.day}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Actions</dt><dd>{r.events}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Est. tokens</dt><dd>{r.tokens_est}</dd></div>
              </dl>
            </div>
          ))}
          {(data.per_member_day || []).length === 0 && <p className="rounded-xl border border-white/10 px-4 py-6 text-center text-sm text-white/40">Nothing yet.</p>}
        </div>
      </section>

      {data.suspended?.length > 0 && (
        <section className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-5">
          <h3 className="font-semibold">AI access suspended</h3>
          <div className="mt-3 space-y-2">
            {data.suspended.map((s) => (
              <div key={s.user_id} className="flex flex-wrap items-center gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate">{s.email || s.user_id}{s.reason ? ` — ${s.reason}` : ''}</span>
                <Button size="sm" variant="outline" onClick={() => restore(s.user_id)} className="rounded-lg border-white/20 bg-transparent text-white hover:bg-white/10">Restore AI</Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold">Recent actions (metadata only)</h3>
        <div className="mt-3 hidden max-h-80 overflow-y-auto md:block">
          <table className="w-full text-sm">
            <thead className="text-left text-[10px] uppercase tracking-wider text-white/40">
              <tr><th className="py-2">Member</th><th className="py-2">Feature</th><th className="py-2">Source</th><th className="py-2">Model</th><th className="py-2">Status</th><th className="py-2">Est. tokens</th><th className="py-2">ms</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(data.recent_events || []).map((r, i) => (
                <tr key={`${r.user_id}-${r.created_date}-${i}`}>
                  <td className="py-2 text-xs">{r.email || r.user_id}</td>
                  <td className="py-2 text-xs">{r.feature}</td>
                  <td className="py-2 text-xs text-white/60">{r.source}</td>
                  <td className="py-2 text-xs text-white/60">{r.model}</td>
                  <td className="py-2 text-xs">{r.status}</td>
                  <td className="py-2 text-xs">{r.tokens_est}</td>
                  <td className="py-2 text-xs text-white/50">{r.latency_ms}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 max-h-80 space-y-2 overflow-y-auto md:hidden">
          {(data.recent_events || []).map((r, i) => (
            <div key={`e-${r.user_id}-${r.created_date}-${i}`} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="truncate text-sm font-medium">{r.email || r.user_id}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-white/45">Feature</dt><dd>{r.feature}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Source</dt><dd className="text-white/70">{r.source}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Model</dt><dd className="text-white/70">{r.model}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Status</dt><dd>{r.status}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Est. tokens</dt><dd>{r.tokens_est}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">ms</dt><dd className="text-white/70">{r.latency_ms}</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-white/40">The log deliberately stores no prompts, answers or lead details — enough to debug and cost-report, nothing personal.</p>
      </section>

      <Button onClick={load} variant="outline" className="rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Refresh
      </Button>
    </div>
  );
}