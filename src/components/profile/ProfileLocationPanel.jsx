import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, MapPin, ShieldCheck } from 'lucide-react';
import LocationControls from '@/components/profile/LocationControls';
import { authorizesPrecision, locationVisibilityLabel } from '@/lib/locationOptions';

// Location + visibility for the member's own record. Used by the onboarding
// step that runs after account verification and by Edit Profile, so both
// surfaces are literally the same controls and the same server action.
//
// Completing a location publishes nothing: discovery consent is a separate,
// unchecked-by-default choice on this same panel.

const EMPTY = {
  country_code: '',
  admin_region: '',
  city: '',
  location_visibility: 'private',
  location_source: 'unset',
  discovery_opt_in: false,
  baddest_baddie_interest: false,
};

export default function ProfileLocationPanel({
  framed = true,
  showConsent = true,
  completionLabel = 'Save location',
  onSaved,
  onDone,
  onSkip,
  skipLabel = 'Skip for now',
}) {
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [stateLabel, setStateLabel] = useState('');

  const applyServer = (data) => {
    const settings = data?.settings || {};
    setDraft({
      country_code: settings.country_code || '',
      admin_region: settings.admin_region || '',
      city: settings.city || '',
      location_visibility: settings.location_visibility || 'private',
      location_source: settings.location_source || 'unset',
      discovery_opt_in: settings.discovery_opt_in === true,
      baddest_baddie_interest: settings.baddest_baddie_interest === true,
    });
    setStateLabel(data?.state_label || '');
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.functions.invoke('updateShowcaseSettings', { action: 'status' });
        if (res.data?.error) throw new Error(res.data.error);
        applyServer(res.data || {});
        setLoaded(true);
      } catch (error) {
        toast({ title: error?.response?.data?.error || error.message || 'Could not load your location settings', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await base44.functions.invoke('updateShowcaseSettings', {
        action: 'save_location',
        location: {
          country_code: draft.country_code,
          admin_region: draft.admin_region,
          city: draft.city,
          location_visibility: draft.location_visibility,
          location_source: draft.location_source,
        },
        // Only sent once the real settings loaded: a failed load must never be
        // read as "she withdrew", and the server preserves what it does not get.
        discovery_opt_in: loaded && showConsent ? draft.discovery_opt_in === true : undefined,
        baddest_baddie_interest: draft.baddest_baddie_interest === true,
      });
      if (res.data?.error) throw new Error(res.data.error);
      applyServer(res.data || {});
      toast({
        title: draft.location_visibility === 'private' ? 'Location kept private' : 'Location saved',
        description: 'Every BaddieLink showcase and profile view uses this straight away.',
      });
      onSaved?.(res.data || {});
      onDone?.();
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not save your location', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={`grid place-items-center rounded-2xl border border-white/10 bg-white/[0.03] py-10 ${framed ? '' : 'border-0 bg-transparent'}`}>
        <Loader2 className="h-5 w-5 animate-spin text-fuchsia-400" />
      </div>
    );
  }

  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <MapPin className="h-4 w-4 text-fuchsia-400" /> Which city do you represent?
          </h2>
          <p className="mt-1 max-w-xl text-sm text-white/60">
            Choose the city you represent, not your precise current location. You control what appears publicly.
          </p>
        </div>
        {stateLabel ? (
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">{stateLabel}</span>
        ) : null}
      </div>

      <div className="mt-4">
        <LocationControls
          value={draft}
          disabled={saving}
          idPrefix="profile-location"
          onChange={(fields) => setDraft((current) => ({ ...current, ...fields }))}
        />
      </div>

      <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/70">
          <ShieldCheck className="h-3.5 w-3.5 text-fuchsia-400" /> Your choices
        </h3>

        <label className="flex items-start gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={draft.baddest_baddie_interest === true}
            disabled={saving}
            onChange={(event) => setDraft((current) => ({ ...current, baddest_baddie_interest: event.target.checked }))}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>
            Notify me when Baddest Baddie opens
            <span className="mt-1 block text-[11px] leading-snug text-white/45">
              This only saves your interest. It does not enter you and nothing is sent today. Entering a real competition
              will need its own consent, an 18+ age check and the official rules, and we will ask again before any message.
            </span>
          </span>
        </label>

        {showConsent ? (
          <label className="flex items-start gap-3 text-sm text-white/80">
            <input
              type="checkbox"
              checked={draft.discovery_opt_in === true}
              disabled={saving}
              onChange={(event) => setDraft((current) => ({ ...current, discovery_opt_in: event.target.checked }))}
              className="mt-0.5 h-4 w-4 accent-fuchsia-500"
            />
            <span>
              Allow my profile to appear in BaddieLink discovery and promotional features
              <span className="mt-1 block text-[11px] leading-snug text-white/45">
                Off by default and separate from your location. Finishing your location does not publish your profile.
                Only your photo, name, handle, the location level you chose above, your categories and an authorized
                audience metric are ever shown, and an admin still has to approve the card. Switching this off removes
                your card from the showcases right away.
              </span>
            </span>
          </label>
        ) : null}

        <p className="text-[11px] leading-relaxed text-white/40">
          A location you choose is not proof of residency, so it never adds a verification badge. If you joined a
          competition later, changing city would not silently move votes or rankings between cities — that stays governed
          by the competition's eligibility rules.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={save} disabled={saving} className="rounded-full bg-fuchsia-500 font-bold hover:bg-fuchsia-400">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {completionLabel}
        </Button>
        {onSkip ? (
          <Button type="button" variant="outline" onClick={onSkip} disabled={saving} className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10">
            {skipLabel}
          </Button>
        ) : null}
        <span className="text-[11px] text-white/45">
          {authorizesPrecision(draft.location_visibility, 'city') ? 'City and state placement allowed' : `${locationVisibilityLabel(draft.location_visibility)}`}
        </span>
      </div>
    </>
  );

  if (!framed) return <div className="space-y-1">{body}</div>;

  return <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">{body}</div>;
}