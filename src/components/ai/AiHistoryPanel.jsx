import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { History, Trash2, ChevronDown, Loader2, ShieldCheck } from 'lucide-react';
import { callAiFn } from '@/lib/aiClient';

const FEATURE_LABELS = {
  bio: 'Bio Designer',
  link_titles: 'Link titles',
  captions: 'Captions',
  hooks: 'Hooks',
  ideas: 'Content ideas',
  events: 'Event Discovery',
};

// Private AI history, owned by the member: only their own conversations appear
// here (visitor receptionist exchanges are never stored), and "Delete My AI
// History" removes every one of them. Moderation records and the metadata-only
// usage log are separate and are not deletable from here.
export default function AiHistoryPanel({ conversations, onChanged }) {
  const { toast } = useToast();
  const [openId, setOpenId] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState('');

  const removeOne = async (id) => {
    setBusy(id);
    const res = await callAiFn('deleteBaddieAiHistory', { conversation_id: id });
    setBusy('');
    if (!res.ok) {
      toast({ title: res.message || 'Could not delete that', variant: 'destructive' });
      return;
    }
    toast({ title: 'Draft deleted from your history' });
    onChanged?.();
  };

  const removeAll = async () => {
    setBusy('all');
    const res = await callAiFn('deleteBaddieAiHistory', {});
    setBusy('');
    setConfirming(false);
    if (!res.ok) {
      toast({ title: res.message || 'Could not delete your history', variant: 'destructive' });
      return;
    }
    toast({ title: `Deleted ${res.data.deleted || 0} AI conversation${res.data.deleted === 1 ? '' : 's'}` });
    onChanged?.();
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-semibold"><History className="w-4 h-4 text-fuchsia-400" /> My AI history</h2>
            <p className="mt-1 text-sm text-white/55">Private to you. Visitors' questions to your receptionist are never stored here.</p>
          </div>
          {conversations?.length > 0 && (
            confirming ? (
              <div className="flex gap-2">
                <Button onClick={removeAll} disabled={busy === 'all'} variant="destructive" className="min-h-[44px] rounded-xl">
                  {busy === 'all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Yes, delete everything
                </Button>
                <Button variant="ghost" onClick={() => setConfirming(false)} className="min-h-[44px] rounded-xl text-white/60">Cancel</Button>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setConfirming(true)} className="min-h-[44px] rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10">
                <Trash2 className="w-4 h-4" /> Delete My AI History
              </Button>
            )
          )}
        </div>
        <p className="flex items-start gap-1.5 text-[11px] text-white/40">
          <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          Deleting removes the drafts and messages from your account. Usage counts and moderation records (if any) stay, because they hold no personal content.
        </p>
      </section>

      {(!conversations || conversations.length === 0) ? (
        <p className="py-8 text-center text-sm text-white/40">No AI conversations yet.</p>
      ) : (
        <div className="space-y-2">
          {conversations.map((c) => (
            <article key={c.id} className="rounded-2xl border border-white/10 bg-white/5">
              <div className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{c.title || 'AI draft'}</p>
                  <p className="text-xs text-white/45">
                    {FEATURE_LABELS[c.feature] || c.feature} · {c.message_count} message{c.message_count === 1 ? '' : 's'} · {c.last_message_at ? new Date(c.last_message_at).toLocaleDateString() : ''}
                    {c.approved_applied ? ' · approved' : ''}
                  </p>
                </div>
                <Button size="icon" variant="ghost" aria-label="Show messages" onClick={() => setOpenId(openId === c.id ? '' : c.id)} className="text-white/50 hover:text-white">
                  <ChevronDown className={`w-4 h-4 transition ${openId === c.id ? 'rotate-180' : ''}`} />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Delete this conversation" disabled={busy === c.id} onClick={() => removeOne(c.id)} className="text-white/40 hover:text-rose-300">
                  {busy === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </Button>
              </div>
              {openId === c.id && (
                <div className="space-y-2 border-t border-white/10 p-4">
                  {(c.messages || []).map((m, i) => (
                    <div key={`${c.id}-${i}`} className={`rounded-xl p-3 text-sm ${m.role === 'assistant' ? 'bg-black/25 text-white/80' : 'bg-fuchsia-500/10 text-white/85'}`}>
                      <p className="mb-1 text-[10px] uppercase tracking-wider text-white/40">{m.role === 'assistant' ? 'Baddie AI' : 'You'}</p>
                      <p className="whitespace-pre-wrap break-words">{m.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}