import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Sparkles, PenLine, CalendarDays, MessageCircle, History, ArrowUpRight, ShieldAlert, Users, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import AiUsageMeter from '@/components/ai/AiUsageMeter';
import AiBioDesigner from '@/components/ai/AiBioDesigner';
import AiContentWriter from '@/components/ai/AiContentWriter';
import AiEventDiscovery from '@/components/ai/AiEventDiscovery';
import AiHistoryPanel from '@/components/ai/AiHistoryPanel';
import PersonalAIPanel from '@/components/dashboard/PersonalAIPanel';
import { callAiFn } from '@/lib/aiClient';

// Baddie AI — one premium AI suite in the dashboard: Bio & Profile Designer,
// Caption & Content Writer, Event Discovery, the Profile Receptionist and the
// member's private AI history, all behind the same credit meter.
const SUB_TABS = [
  { id: 'overview', label: 'Overview', icon: Sparkles },
  { id: 'bio', label: 'Bio Designer', icon: Sparkles },
  { id: 'content', label: 'Content Writer', icon: PenLine },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'receptionist', label: 'Receptionist', icon: MessageCircle },
  { id: 'history', label: 'History', icon: History },
];

const FEATURE_CARDS = [
  { id: 'bio', key: 'bio', title: 'AI Bio & Profile Designer', blurb: 'Bio, better link titles and a theme suggestion — you approve before anything is applied.', icon: Sparkles },
  { id: 'content', key: 'captions', title: 'AI Caption & Content Writer', blurb: 'Captions, hooks and content ideas for Instagram and TikTok, ready to copy.', icon: PenLine },
  { id: 'events', key: 'events', title: 'AI Event Discovery', blurb: 'Ask what is happening and get an answer built only from real event listings.', icon: CalendarDays },
  { id: 'receptionist', key: 'receptionist', title: 'AI Profile Receptionist', blurb: 'Answers visitors on your public profile and collects interested leads for you.', icon: MessageCircle },
];

export default function BaddieAiPanel({ profile, entitlement, onUpgrade, onOpenTab, onProfileSaved }) {
  const { toast } = useToast();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [consent, setConsent] = useState('unset');

  const load = useCallback(async () => {
    const res = await callAiFn('getBaddieAiDashboard', { profile_id: profile.id });
    if (!res.ok) {
      toast({ title: res.message || 'Could not load Baddie AI', variant: 'destructive' });
      setLoading(false);
      return;
    }
    setData(res.data);
    setConsent(res.data?.events?.consent || 'unset');
    setLoading(false);
  }, [profile.id, toast]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (tab === 'history') load(); }, [tab, load]);

  if (loading) {
    return <div className="grid place-items-center py-12"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  }
  if (!data) return null;

  const premium = !!data.entitlement?.premium;
  const features = data.features || {};
  const applyMeter = (meter) => {
    if (meter) setData((d) => (d ? { ...d, meter } : d));
    load();
  };
  const featureLocked = (key) => !premium || features[key]?.enabled === false;

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-white/10 bg-gradient-to-r from-fuchsia-500/15 to-pink-500/5 p-5">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Sparkles className="h-5 w-5 text-fuchsia-400" /> Baddie AI
        </h1>
        <p className="mt-1 text-sm text-white/60">
          One assistant for your profile, your content and your visitors. Nothing is applied, sent or published without your approval.
        </p>
        <p className="mt-2 text-[11px] text-white/40">
          Quick tasks (captions, hooks, ideas) run on {data.limits?.cheap_model}. Complex work (your bio, events, your visitors' questions) runs on {data.limits?.strong_model}. Token figures you see in admin are estimates from prompt length.
        </p>
      </header>

      <nav className="flex gap-1 overflow-x-auto" aria-label="Baddie AI sections">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${tab === t.id ? 'border border-fuchsia-500/30 bg-fuchsia-500/20 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'}`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </nav>

      {data.member_state?.ai_access === 'suspended' && (
        <p className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          AI access is paused on this account{data.member_state.suspension_reason ? `: ${data.member_state.suspension_reason}` : '.'} Contact support if you think that is wrong.
        </p>
      )}

      {tab === 'overview' && (
        <>
          <AiUsageMeter meter={data.meter} onUpgrade={onUpgrade} />

          {Number(data.member_state?.open_flags || 0) > 0 && (
            <p className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
              {data.member_state.open_flags} report{data.member_state.open_flags === 1 ? '' : 's'} about AI content on your account {data.member_state.open_flags === 1 ? 'is' : 'are'} waiting for human review.
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {FEATURE_CARDS.map((card) => {
              const locked = featureLocked(card.key);
              return (
                <button
                  key={card.id}
                  onClick={() => setTab(card.id)}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-fuchsia-400/40 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center gap-2">
                    <card.icon className="h-4 w-4 text-fuchsia-400" />
                    <p className="font-semibold">{card.title}</p>
                    <span className="ml-auto">
                      {locked ? <Lock className="h-4 w-4 text-white/30" /> : <ArrowUpRight className="h-4 w-4 text-white/30" />}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white/55">{card.blurb}</p>
                  {locked && <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-fuchsia-300">Premium</p>}
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h2 className="flex items-center gap-2 font-semibold"><MessageCircle className="h-4 w-4 text-fuchsia-400" /> Receptionist status</h2>
            <p className="mt-2 text-sm text-white/60">
              {data.receptionist?.enabled
                ? `Live as ${data.receptionist.assistant_name} on @${data.receptionist.profile_username}.`
                : 'Not switched on yet. Turn it on in the Receptionist tab.'}
            </p>
            {data.receptionist?.enabled && !data.receptionist?.profile_public && (
              <p className="mt-2 text-xs text-amber-200/80">Your profile is not public, so visitors cannot reach the assistant yet.</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setTab('receptionist')} className="min-h-[44px] rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10">Receptionist settings</Button>
              {onOpenTab && (
                <Button variant="ghost" onClick={() => onOpenTab('contacts')} className="min-h-[44px] rounded-xl text-white/60 hover:text-white">
                  <Users className="h-4 w-4" /> See collected leads
                </Button>
              )}
            </div>
          </section>
        </>
      )}

      {tab === 'bio' && (
        <AiBioDesigner
          profile={profile}
          locked={featureLocked('bio')}
          onUpgrade={onUpgrade}
          onOpenTab={onOpenTab}
          onProfileSaved={onProfileSaved}
          onUsed={applyMeter}
          meter={data.meter}
        />
      )}

      {tab === 'content' && (
        <AiContentWriter
          profile={profile}
          locked={featureLocked('captions')}
          onUpgrade={onUpgrade}
          onUsed={applyMeter}
          meter={data.meter}
        />
      )}

      {tab === 'events' && (
        <AiEventDiscovery
          profile={profile}
          locked={featureLocked('events')}
          onUpgrade={onUpgrade}
          onUsed={applyMeter}
          meter={data.meter}
          consentRequired={data.events?.consent_required !== false}
          consent={consent}
          onConsentChange={setConsent}
        />
      )}

      {tab === 'receptionist' && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h2 className="flex items-center gap-2 font-semibold"><MessageCircle className="h-4 w-4 text-fuchsia-400" /> What your visitors get</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-white/60">
              <li>• An “Ask {data.receptionist?.assistant_name || 'my assistant'}” button on your public profile.</li>
              <li>• Answers built only from your approved bio details, your FAQ and the link categories you allow.</li>
              <li>• A report button on every answer — safety applies to everyone, including free accounts.</li>
              <li>• 18+ profiles only answer a visitor who confirmed they are 18 or older.</li>
              <li>• Visitors who leave details land in your Contacts tab, marked as coming from the AI receptionist.</li>
            </ul>
            {onOpenTab && (
              <Button variant="ghost" onClick={() => onOpenTab('contacts')} className="mt-3 min-h-[44px] rounded-xl text-white/60 hover:text-white">
                <Users className="h-4 w-4" /> Open Contacts
              </Button>
            )}
          </section>
          <PersonalAIPanel profile={profile} entitlement={entitlement} />
        </div>
      )}

      {tab === 'history' && <AiHistoryPanel conversations={data.conversations} onChanged={load} />}
    </div>
  );
}