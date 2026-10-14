import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Send, Sparkles } from 'lucide-react';
import WizardBubble from '@/components/claim/WizardBubble';
import ActivationError from '@/components/cards/ActivationError';
import { VIBES, SOCIAL_PLATFORMS, MAX_SOCIALS, suggestUsername } from '@/components/claim/wizardQuestions';

// AI-guided claim wizard. Four quick questions plus a username, then the AI
// draft is applied and the card is connected in the same flow. This AI is part
// of card activation, so it is free — it is not the Premium AI suite.
export default function ClaimWizard({ cardCode, mode, profiles, onDrafted }) {
  const [answers, setAnswers] = useState({ name: '', vibe: '', craft: '' });
  const [socials, setSocials] = useState([]);
  const [username, setUsername] = useState(profiles[0]?.username || '');
  const [nameInput, setNameInput] = useState('');
  const [craftInput, setCraftInput] = useState('');
  const [pendingPlatform, setPendingPlatform] = useState(SOCIAL_PLATFORMS[0].key);
  const [handleInput, setHandleInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const hasProfile = profiles.length > 0;
  const suggested = useMemo(() => suggestUsername(answers.name), [answers.name]);

  const askName = () => {
    const value = nameInput.trim() || suggested;
    if (!value) return;
    setAnswers((a) => ({ ...a, name: value }));
    if (!hasProfile && !username) setUsername(suggestUsername(value));
  };
  const askCraft = () => {
    const value = craftInput.trim();
    if (!value) return;
    setAnswers((a) => ({ ...a, craft: value }));
  };
  const addSocial = () => {
    const handle = handleInput.trim().replace(/^@+/, '');
    if (!handle) return;
    setSocials((list) => (list.length >= MAX_SOCIALS ? list : [...list, { platform: pendingPlatform, handle }]));
    setHandleInput('');
  };

  const build = async () => {
    setBusy(true);
    setError(null);
    try {
      const chosenUsername = (username || suggested).trim().toLowerCase();
      if (!hasProfile) {
        if (!/^[a-z0-9_]{2,30}$/.test(chosenUsername)) throw new Error('Choose a username with letters, numbers or underscores.');
        const check = await base44.functions.invoke('checkUsername', { username: chosenUsername });
        if (check.data?.status && check.data.status !== 'available') throw new Error(check.data.message || 'That username is taken — try another.');
      }
      const res = await base44.functions.invoke('buildClaimProfile', {
        card_code: cardCode,
        answers: { ...answers, socials },
      });
      if (res.data?.error) throw new Error(res.data.error);
      onDrafted({ draft: res.data.draft, usedAi: !!res.data.used_ai, username: chosenUsername, hasProfile });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const step = !answers.name ? 'name' : !answers.vibe ? 'vibe' : !answers.craft ? 'craft' : 'socials';

  return (
    <div className="space-y-3">
      <WizardBubble>Hi 👋 I'll set up your BaddieLink in a few quick questions — then your card opens your profile.</WizardBubble>

      {answers.name && <WizardBubble from="me">{answers.name}</WizardBubble>}
      {answers.vibe && <WizardBubble from="me">{answers.vibe}</WizardBubble>}
      {answers.craft && <WizardBubble from="me">{answers.craft}</WizardBubble>}

      {step === 'name' && (
        <>
          <WizardBubble>First — what's your name, or the name you go by?</WizardBubble>
          <div className="flex gap-2">
            <Input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askName()}
              placeholder="Your name or stage name"
              autoFocus
              className="h-12 bg-white/5 border-white/10"
            />
            <Button onClick={askName} disabled={!nameInput.trim()} className="h-12 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><Send className="w-4 h-4" /></Button>
          </div>
        </>
      )}

      {step === 'vibe' && (
        <>
          <WizardBubble>Nice. Pick the vibe you want your profile to give off.</WizardBubble>
          <div className="flex flex-wrap gap-2">
            {VIBES.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, vibe: v.key }))}
                className="min-h-[44px] rounded-full border border-white/15 px-4 text-sm text-white/80 transition hover:border-fuchsia-400 hover:text-white"
              >
                {v.label}
              </button>
            ))}
          </div>
        </>
      )}

      {step === 'craft' && (
        <>
          <WizardBubble>What do you do? A few words is plenty.</WizardBubble>
          <div className="flex gap-2">
            <Input
              value={craftInput}
              onChange={(e) => setCraftInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askCraft()}
              placeholder="Hair stylist, model, DJ, nail tech…"
              autoFocus
              className="h-12 bg-white/5 border-white/10"
            />
            <Button onClick={askCraft} disabled={!craftInput.trim()} className="h-12 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><Send className="w-4 h-4" /></Button>
          </div>
        </>
      )}

      {step === 'socials' && (
        <>
          <WizardBubble>Now your socials — add up to {MAX_SOCIALS}. These become your first links.{socials.length === 0 ? ' (You can skip and add them later.)' : ''}</WizardBubble>
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <span key={`${s.platform}:${s.handle}`} className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1.5 text-xs">
                  {SOCIAL_PLATFORMS.find((p) => p.key === s.platform)?.label}: @{s.handle}
                  <button type="button" aria-label={`Remove ${s.platform}`} onClick={() => setSocials((list) => list.filter((x) => !(x.platform === s.platform && x.handle === s.handle)))} className="text-white/50 hover:text-white">×</button>
                </span>
              ))}
            </div>
          )}
          {socials.length < MAX_SOCIALS && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {SOCIAL_PLATFORMS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPendingPlatform(p.key)}
                    className={`min-h-[40px] rounded-full border px-3 text-xs transition ${pendingPlatform === p.key ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/15 text-white/70 hover:text-white'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value.replace(/^@/, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && addSocial()}
                  placeholder={`@your${pendingPlatform}handle`}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="h-12 bg-white/5 border-white/10"
                />
                <Button onClick={addSocial} disabled={!handleInput.trim()} className="h-12 rounded-xl">Add</Button>
              </div>
            </div>
          )}
        </>
      )}

      {step === 'socials' && !hasProfile && (
        <div className="space-y-2 pt-1">
          <Label htmlFor={`wizard-username-${cardCode}`} className="text-xs text-white/60">Your BaddieLink username (your link: baddielink.me/<span className="text-white">name</span>)</Label>
          <div className="flex items-center rounded-xl border border-white/10 bg-white/5 focus-within:ring-1 focus-within:ring-fuchsia-400">
            <span className="pl-3 text-white/40">@</span>
            <Input
              id={`wizard-username-${cardCode}`}
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/^@/, '').toLowerCase())}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={suggested || 'yourname'}
              className="h-12 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
            />
          </div>
        </div>
      )}

      {error && <ActivationError error={{ message: error }} />}

      {step === 'socials' && (
        <Button onClick={build} disabled={busy} className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-base font-semibold">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} {busy ? 'Writing your profile…' : 'Build my profile'}
        </Button>
      )}

      {mode === 'secret' && step === 'socials' && (
        <p className="text-[11px] text-white/40">Next you'll confirm the activation code printed with your card — that's what links it to you.</p>
      )}
    </div>
  );
}