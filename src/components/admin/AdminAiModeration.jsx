import React, { useEffect, useState } from 'react';
import { Loader2, ShieldAlert, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { callAiFn } from '@/lib/aiClient';

// Moderation queue for AI content. Everyone — free members and their visitors —
// can flag output; every flag lands here for a human decision. Suspending a
// member's AI is an explicit, audited action.
const STATUSES = ['open', 'actioned', 'dismissed'];
const REASON_LABELS = {
  inappropriate: 'Inappropriate',
  spam: 'Spam',
  harassment: 'Harassment',
  unsafe: 'Unsafe',
  bot_suspected: 'Suspected bot',
  other: 'Other',
};

export default function AdminAiModeration() {
  const { toast } = useToast();
  const [status, setStatus] = useState('open');
  const [rows, setRows] = useState(null);
  const [note, setNote] = useState('');

  const load = async (which = status) => {
    setRows(null);
    const res = await callAiFn('adminBaddieAi', { action: 'list_flags', status: which });
    if (!res.ok) {
      setRows([]);
      toast({ title: res.message || 'Could not load flags', variant: 'destructive' });
      return;
    }
    setRows(res.data.rows || []);
  };

  useEffect(() => { load(status); }, [status]);

  const decide = async (row, decision) => {
    const res = await callAiFn('adminBaddieAi', { action: 'resolve_flag', flag_id: row.id, decision, note });
    toast(res.ok ? { title: `Flag ${decision === 'dismiss' ? 'dismissed' : 'actioned'}` } : { title: res.message || 'Failed', variant: 'destructive' });
    setNote('');
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`min-h-[38px] rounded-xl px-4 text-sm font-medium capitalize ${status === s ? 'border border-fuchsia-500/30 bg-fuchsia-500/20 text-fuchsia-300' : 'text-white/50 hover:text-white'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
        <label htmlFor="ai-flag-note" className="text-xs text-white/60">Note for the audit trail (used when suspending AI access)</label>
        <input
          id="ai-flag-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. repeated unsafe receptionist answers"
          className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white"
        />
      </div>

      {rows === null ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/40">No {status} AI flags.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <article key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <Flag className="h-4 w-4 text-amber-300" />
                    {REASON_LABELS[r.reason] || r.reason}
                    <span className="text-xs font-normal text-white/50">{r.source} · {r.feature}</span>
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    {r.profile_username ? `@${r.profile_username}` : 'no profile'} · {r.owner_email || r.owner_user_id || 'no member'} · {new Date(r.created_date).toLocaleString()}
                  </p>
                  {r.detail && <p className="mt-2 whitespace-pre-wrap text-sm text-white/75">Reporter: {r.detail}</p>}
                  {r.excerpt && (
                    <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/10 bg-black/25 p-3 text-sm text-white/70">
                      Review excerpt (redacted): {r.excerpt}
                    </p>
                  )}
                  {r.action_taken && r.action_taken !== 'none' && <p className="mt-2 text-xs text-amber-200">Action: {r.action_taken}</p>}
                </div>
                {status === 'open' && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => decide(r, 'dismiss')} className="rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-white/10">Dismiss</Button>
                    <Button size="sm" onClick={() => decide(r, 'warn')} className="rounded-lg bg-amber-500/20 text-amber-200 hover:bg-amber-500/30">Warn member</Button>
                    <Button size="sm" onClick={() => decide(r, 'block')} className="rounded-lg bg-white/10 text-white hover:bg-white/20">Block content</Button>
                    <Button size="sm" onClick={() => decide(r, 'suspend_ai')} className="rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/30">
                      <ShieldAlert className="h-3.5 w-3.5" /> Suspend AI
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}