import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, PenLine, Copy, X, Info } from 'lucide-react';
import AiOutputActions from '@/components/ai/AiOutputActions';
import AiUpgradeCard from '@/components/ai/AiUpgradeCard';
import { AI_KINDS, AI_PLATFORMS, AI_TONES, callAi, copyText, describeAiError } from '@/lib/aiClient';

// AI Caption & Content Writer — captions, hooks and content ideas per platform
// and tone. Output is text to copy; Baddie AI has no publishing path at all, so
// there is nothing to auto-post even if the member wanted it to.
export default function AiContentWriter({ profile, locked, onUpgrade, onUsed, meter }) {
  const { toast } = useToast();
  const [kind, setKind] = useState('captions');
  const [platform, setPlatform] = useState('instagram');
  const [tone, setTone] = useState(AI_TONES[0]);
  const [topic, setTopic] = useState('');
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setBusy(true);
    setError('');
    setItems([]);
    const res = await callAi({
      feature: kind,
      profile_id: profile?.id,
      platform,
      tone,
      topic,
      count: 3,
    });
    setBusy(false);
    if (!res.ok) {
      setError(describeAiError(res.code) || res.message);
      return;
    }
    setItems(res.data.output?.items || []);
    onUsed?.(res.meter);
  };

  if (locked) {
    return (
      <AiUpgradeCard
        title="AI Caption & Content Writer"
        description="Captions, scroll-stopping hooks and content ideas written for your platform and your voice."
        bullets={['Instagram and TikTok tone', 'Captions, hooks and post ideas', 'Copies straight to your clipboard — Baddie AI never posts for you']}
        onUpgrade={onUpgrade}
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PenLine className="w-5 h-5 text-fuchsia-400" />
          <h2 className="font-semibold">AI Caption & Content Writer</h2>
          {meter && <span className="ml-auto text-xs text-white/40">{meter.remaining} AI actions left</span>}
        </div>

        <div className="flex flex-wrap gap-2">
          {AI_KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              onClick={() => { setKind(k.value); setItems([]); }}
              className={`min-h-[38px] rounded-full border px-3.5 text-sm transition ${kind === k.value ? 'border-fuchsia-400/60 bg-fuchsia-500/15 text-white' : 'border-white/15 text-white/70 hover:bg-white/5'}`}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ai-platform" className="text-xs text-white/60">Platform</Label>
            <select id="ai-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="h-10 w-full rounded-md border border-white/15 bg-white/5 px-2 text-sm text-white">
              {AI_PLATFORMS.map((p) => <option key={p.value} value={p.value} className="bg-[#1a1a24]">{p.label}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ai-tone" className="text-xs text-white/60">Tone</Label>
            <select id="ai-tone" value={tone} onChange={(e) => setTone(e.target.value)} className="h-10 w-full rounded-md border border-white/15 bg-white/5 px-2 text-sm text-white">
              {AI_TONES.map((t) => <option key={t} value={t} className="bg-[#1a1a24]">{t}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ai-topic" className="text-xs text-white/60">What is it about?</Label>
          <Input id="ai-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. new braid install, weekend availability, gym progress" className="border-white/15 bg-white/5 text-white" />
        </div>

        <Button onClick={generate} disabled={busy} className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <PenLine className="w-4 h-4" />} {busy ? 'Writing…' : 'Write 3 options'}
        </Button>

        {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">{error}</p>}
      </section>

      {items.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/40">
            <Info className="w-3.5 h-3.5" /> {AI_KINDS.find((k) => k.value === kind)?.label} — copy only
          </p>
          {items.map((item, i) => (
            <div key={`${i}-${item.slice(0, 12)}`} className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm text-white/85">{item}</p>
              <Button size="icon" variant="ghost" aria-label="Copy this option" onClick={() => copyText(item, toast)} className="shrink-0 text-white/50 hover:text-white">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <AiOutputActions
            onCopy={() => copyText(items.join('\n\n'), toast)}
            onDiscard={() => setItems([])}
            showApprove={false}
            discardLabel="Clear"
            note="Nothing is published from here. Copy what you like and post it yourself — Baddie AI has no posting, sending or scheduling path."
          />
        </section>
      )}
    </div>
  );
}