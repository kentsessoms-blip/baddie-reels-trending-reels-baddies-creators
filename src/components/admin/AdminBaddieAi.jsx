import React, { useEffect, useState } from 'react';
import { Loader2, DollarSign, Settings2, ShieldAlert, History } from 'lucide-react';
import { LazyAdminAiCosts, ChartSuspense } from '@/components/charts/lazyCharts';
import AdminAiRules from '@/components/admin/AdminAiRules';
import AdminAiModeration from '@/components/admin/AdminAiModeration';
import { callAiFn } from '@/lib/aiClient';

// Admin section for Baddie AI: cost dashboard, usage rules, moderation queue and
// the audit trail of AI admin changes. The audit list is the same AdminAuditLog
// the rest of the admin uses, filtered to ai_* actions.
const VIEWS = [
  { id: 'costs', label: 'Costs & usage', icon: DollarSign },
  { id: 'rules', label: 'Usage rules', icon: Settings2 },
  { id: 'moderation', label: 'Moderation queue', icon: ShieldAlert },
  { id: 'audit', label: 'AI audit log', icon: History },
];

export default function AdminBaddieAi() {
  const [view, setView] = useState('costs');
  const [audit, setAudit] = useState(null);

  useEffect(() => {
    if (view !== 'audit') return;
    setAudit(null);
    callAiFn('adminBaddieAi', { action: 'list_audit' }).then((res) => setAudit(res.ok ? (res.data.rows || []) : []));
  }, [view]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={`flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-sm font-medium transition ${view === v.id ? 'border border-fuchsia-500/30 bg-fuchsia-500/20 text-fuchsia-300' : 'text-white/50 hover:text-white'}`}
          >
            <v.icon className="h-4 w-4" /> {v.label}
          </button>
        ))}
      </div>

      {view === 'costs' && <ChartSuspense><LazyAdminAiCosts /></ChartSuspense>}
      {view === 'rules' && <AdminAiRules />}
      {view === 'moderation' && <AdminAiModeration />}

      {view === 'audit' && (audit === null ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : audit.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/40">No AI admin changes recorded yet.</p>
      ) : (
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left text-[10px] uppercase tracking-wider text-white/50">
              <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">When</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {audit.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-xs font-semibold text-fuchsia-300">{r.action}</td>
                  <td className="px-4 py-3 text-xs">{r.target_user_id}</td>
                  <td className="px-4 py-3 text-xs text-white/60 break-all">{r.details}</td>
                  <td className="px-4 py-3 text-xs text-white/50">{r.created_date ? new Date(r.created_date).toLocaleString() : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}