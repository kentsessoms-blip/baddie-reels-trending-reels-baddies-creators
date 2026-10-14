import React, { useEffect, useState } from 'react';
import { Loader2, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { callAiFn } from '@/lib/aiClient';

// Usage rules editor. Every limit, toggle and model lives in the AiConfig row —
// nothing about Baddie AI is hard-coded, so these fields are the whole control
// surface. Saving writes an admin audit entry.
const NUMBERS = [
  { key: 'premium_monthly_actions', label: 'Premium AI actions per month', hint: 'Default 300. Applies to paid and trialing members.' },
  { key: 'free_monthly_actions', label: 'Free AI actions per month', hint: 'Default 0 — free accounts get upsell cards instead of actions.' },
  { key: 'warn_threshold_percent', label: 'Meter warning at (%)', hint: 'Default 80.' },
  { key: 'member_actions_per_hour', label: 'Member rate limit per hour', hint: 'Default 40.' },
  { key: 'member_actions_per_day', label: 'Member rate limit per day', hint: 'Default 120.' },
  { key: 'visitor_questions_per_hour', label: 'Visitor questions per hour (per connection)', hint: 'Default 20.' },
  { key: 'visitor_leads_per_hour', label: 'Visitor leads per hour (per connection)', hint: 'Default 5.' },
  { key: 'lead_daily_cap', label: 'Leads per profile per day', hint: 'Default 25.' },
  { key: 'min_member_age', label: 'Minimum member age for AI', hint: 'Default 18.' },
];

const TOGGLES = [
  { key: 'feat_bio_designer', label: 'AI Bio & Profile Designer' },
  { key: 'feat_content_writer', label: 'AI Caption & Content Writer' },
  { key: 'feat_event_discovery', label: 'AI Event Discovery' },
  { key: 'feat_receptionist', label: 'AI Profile Receptionist' },
  { key: 'feat_visitor_reports', label: 'Visitor report button on AI answers' },
  { key: 'receptionist_collect_leads', label: 'Receptionist lead collection allowed' },
  { key: 'events_api_enabled', label: 'Query the external events API' },
  { key: 'moderation_auto_flag', label: 'Auto-flag screened content for human review' },
  { key: 'require_events_consent', label: 'Require member consent before events queries' },
];

const STRONG_FEATURES = ['bio', 'link_titles', 'captions', 'hooks', 'ideas', 'events', 'receptionist'];

export default function AdminAiRules() {
  const { toast } = useToast();
  const [config, setConfig] = useState(null);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await callAiFn('adminBaddieAi', { action: 'get_config' });
      setBusy(false);
      if (!res.ok) {
        toast({ title: res.message || 'Could not load AI rules', variant: 'destructive' });
        return;
      }
      setConfig(res.data.config);
    })();
  }, [toast]);

  const set = (key, value) => setConfig((c) => ({ ...c, [key]: value }));

  const save = async () => {
    setSaving(true);
    const res = await callAiFn('adminBaddieAi', { action: 'save_config', config });
    setSaving(false);
    if (!res.ok) {
      toast({ title: res.message || 'Could not save', variant: 'destructive' });
      return;
    }
    setConfig(res.data.config);
    toast({ title: 'AI rules saved', description: `Updated: ${(res.data.changed || []).join(', ') || 'nothing changed'}` });
  };

  if (busy) return <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  if (!config) return null;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <h3 className="flex items-center gap-2 font-semibold"><Settings2 className="w-4 h-4 text-fuchsia-400" /> Limits and rate limits</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {NUMBERS.map((n) => (
            <div key={n.key} className="space-y-1.5">
              <Label htmlFor={`ai-rule-${n.key}`} className="text-xs text-white/70">{n.label}</Label>
              <Input
                id={`ai-rule-${n.key}`}
                type="number"
                value={config[n.key] ?? ''}
                onChange={(e) => set(n.key, e.target.value === '' ? '' : Number(e.target.value))}
                className="border-white/15 bg-white/5 text-white"
              />
              <p className="text-[11px] text-white/40">{n.hint}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <h3 className="font-semibold">Model routing</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ai-cheap-model" className="text-xs text-white/70">Cheap model (captions, hooks, ideas)</Label>
            <Input id="ai-cheap-model" value={config.cheap_model || ''} onChange={(e) => set('cheap_model', e.target.value)} className="border-white/15 bg-white/5 text-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ai-strong-model" className="text-xs text-white/70">Strong model (bio, events, receptionist)</Label>
            <Input id="ai-strong-model" value={config.strong_model || ''} onChange={(e) => set('strong_model', e.target.value)} className="border-white/15 bg-white/5 text-white" />
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-white/70">Features that use the strong model</p>
          <div className="flex flex-wrap gap-2">
            {STRONG_FEATURES.map((f) => {
              const on = (config.strong_features || []).includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => set('strong_features', on ? config.strong_features.filter((x) => x !== f) : [...(config.strong_features || []), f])}
                  className={`min-h-[38px] rounded-full border px-3.5 text-sm transition ${on ? 'border-fuchsia-400/60 bg-fuchsia-500/15 text-white' : 'border-white/15 text-white/60 hover:bg-white/5'}`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <h3 className="font-semibold">Feature access toggles</h3>
        {TOGGLES.map((t) => (
          <div key={t.key} className="flex items-center justify-between gap-4 rounded-xl border border-white/10 px-3 py-2.5">
            <Label htmlFor={`ai-toggle-${t.key}`} className="text-sm text-white/75">{t.label}</Label>
            <Switch id={`ai-toggle-${t.key}`} checked={config[t.key] !== false} onCheckedChange={(v) => set(t.key, v)} />
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2">
        <h3 className="font-semibold">Events integration</h3>
        <Label htmlFor="ai-events-url" className="text-xs text-white/70">Read-only public events endpoint</Label>
        <Input id="ai-events-url" value={config.events_api_url || ''} onChange={(e) => set('events_api_url', e.target.value)} className="border-white/15 bg-white/5 text-white" />
        <p className="text-[11px] text-white/40">The client calls this URL server-side with a 6-second timeout and falls back to BaddieLink's own event data when it is unavailable. A missing or empty endpoint is not an error — it is reported honestly to the member.</p>
      </section>

      <Button onClick={save} disabled={saving} className="min-h-[46px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Settings2 className="w-4 h-4" />} Save AI rules
      </Button>
    </div>
  );
}