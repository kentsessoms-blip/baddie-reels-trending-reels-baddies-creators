import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Sparkles, Wand2, RefreshCw, Palette, ArrowUpRight } from 'lucide-react';
import AiOutputActions from '@/components/ai/AiOutputActions';
import { callAi, copyText, describeAiError } from '@/lib/aiClient';

// AI Bio & Profile Designer — a chat-style wizard that asks a few questions and
// drafts the member's display name, bio, better link titles and one theme
// suggestion. The draft is applied ONLY when the member approves it, through the
// existing saveProfile path; link titles and the theme are handed to the member's
// own editors so nothing is written behind their back.
const VIBES = ['bold & glam', 'soft & cute', 'edgy & dark', 'clean & professional', 'fun & playful'];

export default function AiBioDesigner({ profile, locked, onUpgrade, onOpenTab, onProfileSaved, onUsed, meter }) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    name: profile?.display_name || '',
    vibe: '',
    craft: profile?.occupation || '',
    socials: '',
    current_bio: profile?.bio || '',
  });
  const [output, setOutput] = useState(null);
  const [busy, setBusy] = useState(false);
  const [applying, setApplying] = useState(false);
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState('');

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));
  const reset = () => { setOutput(null); setApproved(false); setError(''); };

  const generate = async () => {
    setBusy(true);
    setError('');
    reset();
    const res = await callAi({ feature: 'bio', profile_id: profile?.id, answers });
    setBusy(false);
    if (!res.ok) {
      setError(describeAiError(res.code) || res.message);
      return;
    }
    setOutput(res.data.output || null);
    onUsed?.(res.meter);
  };

  const approve = async () => {
    if (!output) return;
    setApplying(true);
    try {
      const res = await base44.functions.invoke('saveProfile', {
        profileId: profile.id,
        fields: { display_name: output.display_name, bio: output.bio },
      });
      if (res.data?.error) throw new Error(res.data.error);
      setApproved(true);
      onProfileSaved?.(res.data.profile);
      toast({ title: 'Profile updated', description: 'Your name and bio are live. Link titles and theme are yours to apply below.' });
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Could not apply that.');
    } finally {
      setApplying(false);
    }
  };

  if (locked) {
    return (
      <AiLockedCard
        title="AI Bio & Profile Designer"
        description="Answer a few questions and get a bio, better link titles and a theme suggestion written for you."
        onUpgrade={onUpgrade}
      />
    );
  }

  const steps = [
    { key: 'name', label: 'What should people call you?', placeholder: 'Your name or brand name' },
    { key: 'vibe', label: 'Pick your vibe', chips: VIBES, placeholder: 'Or describe it in your own words' },
    { key: 'craft', label: 'What do you do?', placeholder: 'e.g. hairstylist in Atlanta, fitness coach' },
    { key: 'socials', label: 'Where do people find you? (optional)', placeholder: 'e.g. instagram: jasmine.hair, tiktok: jasminehair' },
    { key: 'current_bio', label: 'Anything in your own words? (optional)', placeholder: 'A sentence you already like, or what you want to say' },
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-fuchsia-400" />
          <h2 className="font-semibold">AI Bio & Profile Designer</h2>
          {meter && <span className="ml-auto text-xs text-white/40">{meter.remaining} AI actions left</span>}
        </div>
        <p className="text-sm text-white/55">Answer a few questions. You approve the draft before anything touches your profile.</p>

        {!output && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-white/85">
              <span className="text-fuchsia-400">{step + 1}/{steps.length}</span> {steps[step].label}
            </p>
            {steps[step].chips && (
              <div className="flex flex-wrap gap-2">
                {steps[step].chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => set(steps[step].key, chip)}
                    className={`min-h-[38px] rounded-full border px-3.5 text-sm transition ${answers[steps[step].key] === chip ? 'border-fuchsia-400/60 bg-fuchsia-500/15 text-white' : 'border-white/15 text-white/70 hover:bg-white/5'}`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
            {steps[step].key === 'current_bio' ? (
              <Textarea value={answers.current_bio} onChange={(e) => set(steps[step].key, e.target.value)} placeholder={steps[step].placeholder} className="min-h-[80px] border-white/15 bg-white/5 text-white" />
            ) : (
              <Input value={answers[steps[step].key]} onChange={(e) => set(steps[step].key, e.target.value)} placeholder={steps[step].placeholder} className="border-white/15 bg-white/5 text-white" />
            )}
            <div className="flex flex-wrap gap-2">
              {step > 0 && (
                <Button variant="ghost" onClick={() => setStep((s) => s - 1)} className="min-h-[44px] rounded-xl text-white/60 hover:text-white">Back</Button>
              )}
              {step < steps.length - 1 ? (
                <Button onClick={() => setStep((s) => s + 1)} disabled={!answers[steps[step].key] && steps[step].key !== 'socials' && steps[step].key !== 'current_bio'} className="min-h-[44px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                  Next
                </Button>
              ) : (
                <Button onClick={generate} disabled={busy || !answers.name} className="min-h-[44px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} {busy ? 'Writing…' : 'Write my draft'}
                </Button>
              )}
              {answers.name && !output && (
                <Button variant="ghost" onClick={generate} disabled={busy} className="min-h-[44px] rounded-xl text-white/50 hover:text-white">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate now
                </Button>
              )}
            </div>
          </div>
        )}

        {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">{error}</p>}
      </section>

      {output && (
        <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-white/40">Display name</p>
            <p className="text-lg font-bold">{output.display_name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-white/40">Draft bio</p>
            <p className="text-sm leading-relaxed text-white/80">{output.bio}</p>
          </div>

          {output.link_titles?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-white/40">Suggested link titles</p>
              <ul className="space-y-1.5">
                {output.link_titles.map((t) => (
                  <li key={t.label} className="rounded-xl border border-white/10 bg-black/20 p-3">
                    <p className="text-sm font-semibold">{t.label}</p>
                    {t.subtitle && <p className="text-xs text-white/55">{t.subtitle}</p>}
                  </li>
                ))}
              </ul>
              {onOpenTab && (
                <button onClick={() => onOpenTab('links')} className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
                  Apply these in My Links <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {output.theme?.preset && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15" style={{ background: output.theme.color }} />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold"><Palette className="w-3.5 h-3.5" /> {output.theme.preset}</p>
                <p className="text-xs text-white/55">{output.theme.reason}</p>
              </div>
              {onOpenTab && (
                <button onClick={() => onOpenTab('theme')} className="ml-auto inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
                  Open Theme Studio <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {output.notes && <p className="text-xs text-white/50">Worth tweaking: {output.notes}</p>}

          <AiOutputActions
            onApprove={approve}
            onDiscard={reset}
            onCopy={() => copyText(`${output.display_name}\n\n${output.bio}`, toast)}
            approved={approved}
            busy={applying}
            approveLabel="Approve & apply name + bio"
            note="Approving writes your display name and bio to your profile. Nothing is posted, sent or published — and no AI ever edits your links or theme without you."
          />
          {output && !approved && (
            <Button variant="ghost" onClick={generate} disabled={busy} className="min-h-[44px] rounded-xl text-white/60 hover:text-white">
              <RefreshCw className="w-4 h-4" /> Write another version
            </Button>
          )}
        </section>
      )}
    </div>
  );
}

function AiLockedCard({ title, description, onUpgrade }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <Sparkles className="mx-auto h-8 w-8 text-fuchsia-400" />
      <h2 className="mt-3 text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-white/60">{description}</p>
      {onUpgrade && <Button onClick={onUpgrade} className="mt-5 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Unlock with Premium</Button>}
    </section>
  );
}