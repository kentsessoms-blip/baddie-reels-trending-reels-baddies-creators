import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CalendarDays, MapPin, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import AiUpgradeCard from '@/components/ai/AiUpgradeCard';
import { callAi, describeAiError } from '@/lib/aiClient';

// AI Event Discovery — "what's happening this weekend?" The answer is written
// only from an event list the server actually fetched. When the BaddieClubs feed
// is not reachable yet, the server falls back to BaddieLink's own event data and
// says so; when there is nothing at all, the assistant says that plainly instead
// of inventing nights out.
export default function AiEventDiscovery({ profile, locked, onUpgrade, onUsed, meter, consentRequired, consent, onConsentChange }) {
  const [question, setQuestion] = useState('');
  const [city, setCity] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ask = async (withConsent = false) => {
    setBusy(true);
    setError('');
    setResult(null);
    const res = await callAi({
      feature: 'events',
      profile_id: profile?.id,
      question,
      city,
      ...(withConsent ? { consent: true } : {}),
    });
    setBusy(false);
    if (!res.ok) {
      if (res.code === 'consent_required') {
        onConsentChange?.('pending');
        setError(describeAiError(res.code));
        return;
      }
      setError(describeAiError(res.code) || res.message);
      return;
    }
    setResult(res.data.output || null);
    onConsentChange?.('granted');
    onUsed?.(res.meter);
  };

  if (locked) {
    return (
      <AiUpgradeCard
        title="AI Event Discovery"
        description="Ask what is happening near you and get an answer built only from real event listings."
        bullets={['Connects to the BaddieClubs events feed (read-only)', 'Falls back to BaddieLink events when that feed is offline', 'Never invents a date, venue or price']}
        onUpgrade={onUpgrade}
      />
    );
  }

  const needsConsent = consentRequired && consent !== 'granted';

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-fuchsia-400" />
          <h2 className="font-semibold">AI Event Discovery</h2>
          {meter && <span className="ml-auto text-xs text-white/40">{meter.remaining} AI actions left</span>}
        </div>

        {needsConsent ? (
          <div className="space-y-3 rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 p-4">
            <p className="flex items-start gap-2 text-sm text-white/85">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-fuchsia-300" />
              Event Discovery asks a public events feed (BaddieClubs, read-only) what is on. It sends only your question and city — never your profile, links, contacts or leads. Consent is required before the first query, and you can withdraw it any time from your AI history settings.
            </p>
            <Button onClick={() => ask(true)} disabled={busy} className="min-h-[44px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />} I agree — ask my question
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="ai-event-q" className="text-xs text-white/60">What do you want to know?</Label>
              <Input id="ai-event-q" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What is happening this weekend?" className="border-white/15 bg-white/5 text-white" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-event-city" className="text-xs text-white/60">City (optional)</Label>
              <Input id="ai-event-city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Atlanta" className="border-white/15 bg-white/5 text-white" />
            </div>
            <Button onClick={() => ask(false)} disabled={busy || !question} className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />} {busy ? 'Checking what is on…' : 'Ask about events'}
            </Button>
          </>
        )}

        {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">{error}</p>}
      </section>

      {result && (
        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm leading-relaxed text-white/85">{result.answer}</p>

          {result.sources?.length > 0 && (
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/40">
              <Info className="w-3.5 h-3.5" />
              {result.sources.includes('baddieclubs') ? 'Live BaddieClubs events feed' : 'BaddieLink events'}
            </p>
          )}
          {result.notice && <p className="text-xs text-amber-200/80">{result.notice}</p>}

          {result.events?.length > 0 && (
            <div className="space-y-2">
              {result.events.map((event) => (
                <article key={`${event.title}-${event.starts_at || ''}`} className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="text-sm font-semibold">{event.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/55">
                    <span>{event.starts_at ? new Date(event.starts_at).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Date not listed'}</span>
                    {(event.venue || event.city) && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {[event.venue, event.city].filter(Boolean).join(', ')}</span>}
                  </div>
                  {event.description && <p className="mt-1.5 text-xs text-white/50">{event.description}</p>}
                  {event.url && (
                    <a href={event.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
                      Event link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}