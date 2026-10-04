import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { CheckCircle2, Circle, EyeOff, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { COUNTRY_OPTIONS, SHOWCASE_CATEGORIES, SHOWCASE_CATEGORY_LABELS } from '@/lib/showcaseOptions';

// Member-side "Get Featured". Discovery is off until the member turns it on
// here; nothing is ever published retroactively and withdrawing is one click.
// Showcase consent, competition entry and publicity are three separate choices.
const EMPTY = {
  discovery_opt_in: false,
  categories: [],
  country_code: '',
  city: '',
  city_visible: true,
  admin_region: '',
  audience_mode: 'none',
  competition_consent: false,
  publicity_consent: false,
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
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Where you show up</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="featured-country" className="text-[11px] uppercase tracking-wider text-white/60">Country</Label>
            <select
              id="featured-country"
              value={draft.country_code || ''}
              onChange={(event) => setDraft({ ...draft, country_code: event.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            >
              <option value="">Choose a country</option>
              {COUNTRY_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>{option.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="featured-region" className="text-[11px] uppercase tracking-wider text-white/60">State / province / region (optional)</Label>
            <Input
              id="featured-region"
              value={draft.admin_region || ''}
              onChange={(event) => setDraft({ ...draft, admin_region: event.target.value })}
              maxLength={80}
              className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white"
            />
          </div>
          <div>
            <Label htmlFor="featured-city" className="text-[11px] uppercase tracking-wider text-white/60">City (optional)</Label>
            <Input
              id="featured-city"
              value={draft.city || ''}
              onChange={(event) => setDraft({ ...draft, city: event.target.value })}
              maxLength={80}
              className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white"
            />
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
            <Switch
              id="featured-city-visible"
              checked={draft.city_visible !== false}
              onCheckedChange={(value) => setDraft({ ...draft, city_visible: value })}
            />
            <Label htmlFor="featured-city-visible" className="text-sm leading-snug text-white/75">
              Show my city publicly
              <span className="mt-1 flex items-start gap-1.5 text-[11px] text-white/45">
                <EyeOff className="mt-[1px] h-3 w-3 shrink-0" />
                Turn this off and only your country is shown. You never have to publish a city.
              </span>
            </Label>
          </div>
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