import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { CheckCircle2, Circle, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { SHOWCASE_CATEGORIES, SHOWCASE_CATEGORY_LABELS } from '@/lib/showcaseOptions';
import LocationControls from '@/components/profile/LocationControls';

// Member-side "Get Featured". Discovery is off until the member turns it on
// here; nothing is ever published retroactively and withdrawing is one click.
// Showcase consent, competition entry and publicity are three separate choices.
const EMPTY = {
  discovery_opt_in: false,
  trucker_opt_in: false,
  categories: [],
  country_code: '',
  city: '',
  admin_region: '',
  location_visibility: 'private',
  location_source: 'unset',
  audience_mode: 'none',
  competition_consent: false,
  publicity_consent: false,
  baddest_baddie_interest: false,
};

export default function GetFeaturedPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [info, setInfo] = useState({ checklist: [], state_label: '', competition: {} });
  const [audience, setAudience] = useState(null);

  const applyServer = (data) => {
    setInfo({
      checklist: data.checklist || [],
      state_label: data.state_label || '',
      competition: data.competition || {},
      college_collections_enabled: data.college_collections_enabled === true,
      has_profile: data.has_profile !== false,
    });
    setDraft(data.settings ? { ...EMPTY, ...data.settings } : { ...EMPTY });
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke('updateShowcaseSettings', { action: 'status' });
      if (res.data?.error) throw new Error(res.data.error);
      applyServer(res.data || {});
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not load discovery settings', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    base44.functions.invoke('connectAudienceProvider', { action: 'list' })
      .then((res) => setAudience(res.data || null))
      .catch(() => setAudience(null));
  }, []);

  const toggleCategory = (category) => {
    setDraft((current) => {
      const has = current.categories.includes(category);
      const categories = has
        ? current.categories.filter((value) => value !== category)
        : [...current.categories, category].slice(0, 3);
      return { ...current, categories };
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await base44.functions.invoke('updateShowcaseSettings', { action: 'save', settings: draft });
      if (res.data?.error) throw new Error(res.data.error);
      applyServer(res.data || {});
      toast({
        title: draft.discovery_opt_in ? 'Discovery settings saved' : 'Discovery switched off',
        description: draft.discovery_opt_in
          ? 'Your card is waiting for review. You can withdraw at any time.'
          : 'Your card is no longer shown in BaddieLink discovery.',
      });
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not save', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const withdraw = async () => {
    setSaving(true);
    try {
      const res = await base44.functions.invoke('updateShowcaseSettings', { action: 'withdraw' });
      if (res.data?.error) throw new Error(res.data.error);
      applyServer(res.data || {});
      toast({ title: 'Withdrawn from discovery', description: 'Your card and any competition eligibility were removed.' });
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not withdraw', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="grid place-items-center rounded-2xl border border-white/10 bg-white/[0.03] py-12">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" />
      </div>
    );
  }

  const missing = info.checklist.filter((item) => !item.met);
  const competition = info.competition || {};

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="h-4 w-4 text-fuchsia-400" /> Get Featured
            </h2>
            <p className="mt-1 max-w-xl text-sm text-white/60">
              Want a chance to appear on BaddieLink? Complete your profile and opt in to discovery.
            </p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
            {info.state_label}
          </span>
        </div>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {info.checklist.map((item) => (
            <li key={item.key} className={`flex items-start gap-2 text-sm ${item.met ? 'text-white/75' : 'text-white/45'}`}>
              {item.met ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
        {missing.length ? (
          <p className="mt-3 text-xs text-white/45">
            Still to do: {missing.map((item) => item.label).join(' · ')}
          </p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Where you represent</h3>
        <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-white/45">
          Choose the city you represent, not your precise current location. You control what appears publicly, and
          completing this never publishes your profile on its own.
        </p>
        <div className="mt-4">
          <LocationControls
            value={draft}
            onChange={(fields) => setDraft((current) => ({ ...current, ...fields }))}
            idPrefix="featured-location"
          />
        </div>

        <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-white/70">Categories (up to 3)</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {SHOWCASE_CATEGORIES.map((category) => {
            const active = draft.categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                aria-pressed={active}
                className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition-colors ${active ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/15 bg-transparent text-white/60 hover:text-white'}`}
              >
                {SHOWCASE_CATEGORY_LABELS[category]}
              </button>
            );
          })}
        </div>

        <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-white/70">Audience metric</h3>
        <select
          aria-label="Audience metric"
          value={draft.audience_mode || 'none'}
          onChange={(event) => setDraft({ ...draft, audience_mode: event.target.value })}
          className="mt-2 min-h-[44px] w-full max-w-sm rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
        >
          <option value="none">Do not show an audience number</option>
          <option value="largest">Largest audience (from one authorized network)</option>
          <option value="combined">Combined reach (sum of authorized networks)</option>
        </select>
        <p className="mt-2 text-[11px] leading-relaxed text-white/45">
          {audience?.note || 'Audience numbers only come from a network’s official API with your authorization.'}
          {' '}
          {audience?.connections?.some((row) => row.connection_status === 'connected')
            ? 'Your connected networks are shown with their last-updated date.'
            : 'No network is connected yet, so no audience number is displayed. Combined reach is never deduplicated and is not a count of unique people.'}
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/70">
          <ShieldCheck className="h-4 w-4 text-fuchsia-400" /> Your consent
        </h3>

        <label className="mt-4 flex items-start gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={draft.baddest_baddie_interest === true}
            onChange={(event) => setDraft({ ...draft, baddest_baddie_interest: event.target.checked })}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>
            Notify me when Baddest Baddie opens
            <span className="mt-1 block text-[11px] text-white/45">
              An interest preference only: it does not enter you and nothing is sent today, because no competition is open yet.
            </span>
          </span>
        </label>

        <label className="mt-4 flex items-start gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={draft.discovery_opt_in === true}
            onChange={(event) => setDraft({ ...draft, discovery_opt_in: event.target.checked })}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>
            Allow my profile to appear in BaddieLink discovery and promotional features
            <span className="mt-1 block text-[11px] text-white/45">
              Off by default. Only your photo, name, handle, approved city/country, categories and authorized audience
              metric are shown. Withdrawing removes your card from the showcases.
            </span>
          </span>
        </label>

        <label className="mt-4 flex min-h-[44px] items-start gap-3 text-sm text-white/80">
          <input type="checkbox" checked={draft.trucker_opt_in === true} onChange={(event) => setDraft({ ...draft, trucker_opt_in: event.target.checked })} className="mt-0.5 h-4 w-4 accent-fuchsia-500" />
          <span>I’m part of the trucking community. Include me in BaddieTrucker discovery.
            <span className="mt-1 block text-xs text-white/70">Optional and off by default. Your public card appears only when general discovery is enabled, your showcase is approved and your profile is public. This is self-identification, not a verified trucking credential. Uncheck and save to leave this community.</span>
          </span>
        </label>

        <label className="mt-4 flex items-start gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={draft.competition_consent === true}
            onChange={(event) => setDraft({ ...draft, competition_consent: event.target.checked })}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>
            Enter Baddest Baddie when it opens (separate from discovery)
            <span className="mt-1 block text-[11px] text-white/45">
              {competition.voting_open
                ? 'Voting is open. Voting is free, 18+ and one vote per member.'
                : 'Voting is not open yet, so nothing is being counted and no ranking exists. Entry stays 18+ and needs a full age check — a checkbox alone does not count.'}
            </span>
          </span>
        </label>

        <label className="mt-4 flex items-start gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={draft.publicity_consent === true}
            onChange={(event) => setDraft({ ...draft, publicity_consent: event.target.checked })}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>
            Allow BaddieLink to feature me in promo posts and campaigns
            <span className="mt-1 block text-[11px] text-white/45">Separate from discovery, and can be switched off on its own.</span>
          </span>
        </label>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={save} disabled={saving} className="rounded-full bg-fuchsia-500 font-bold hover:bg-fuchsia-400">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save discovery settings
          </Button>
          {draft.discovery_opt_in ? (
            <Button onClick={withdraw} disabled={saving} variant="outline" className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10">
              Withdraw from discovery
            </Button>
          ) : null}
        </div>
        <p className="mt-3 text-[11px] text-white/40">
          We never publish your email, phone number, address or precise location, and browsing never uses GPS.
        </p>
      </div>
    </div>
  );
}