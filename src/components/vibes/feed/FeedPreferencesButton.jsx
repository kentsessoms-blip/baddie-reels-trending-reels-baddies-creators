import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { VIBE_INTERESTS } from "@/lib/vibeInterests";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { toast } from "@/components/ui/use-toast";

const TOPIC_OPTIONS = [
  { key: "lifestyle", label: "Lifestyle" },
  { key: "business", label: "Business" },
  { key: "beauty", label: "Beauty" },
];

const FORMAT_OPTIONS = [
  { key: "link", label: "Video links", hint: "TikTok, Instagram, YouTube, Facebook, X" },
  { key: "upload", label: "Uploaded videos", hint: "Videos uploaded to Baddie Reels" },
];

const EMPTY = { topics: [], content_types: [], hidden_creators: [] };

async function prefsCall(payload) {
  const res = await base44.functions.invoke("manageFeedPreferences", payload);
  return res?.data ?? res;
}

// Combined feed controls: what to see more of, which formats to include, and
// which creators to see less of. Everything is stored per member and applied by
// the feed itself, so a choice made here changes the next feed request.
export default function FeedPreferencesButton({ user }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  // Interests are stored on the member's profile, so they are edited here beside
  // the rest of the controls and saved with them.
  const [interests, setInterests] = useState([]);
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const prefs = useQuery({
    queryKey: ["vibe-feed-preferences", user?.id],
    queryFn: () => prefsCall({ action: "get" }),
    enabled: open && !!user?.id,
    staleTime: 0,
    retry: false,
  });

  useEffect(() => {
    if (prefs.data?.preferences) setDraft(prefs.data.preferences);
    if (Array.isArray(prefs.data?.interests)) setInterests(prefs.data.interests);
  }, [prefs.data]);

  if (!user) return null;

  const toggle = (key, value) => setDraft((current) => {
    const list = current[key] || [];
    return { ...current, [key]: list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value] };
  });

  const toggleInterest = (key) => setInterests((current) =>
    current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]);

  const hiddenProfiles = prefs.data?.hidden_creator_profiles || [];

  const persist = async (next) => {
    setSaving(true);
    try {
      const interestRes = await base44.functions.invoke("saveVibeInterests", { action: "save", interests });
      const interestData = interestRes?.data ?? interestRes;
      if (interestData?.error) throw new Error(interestData.error);
      const result = await prefsCall({ action: "save", ...next });
      if (result?.error) throw new Error(result.error);
      setDraft(result.preferences || EMPTY);
      await queryClient.invalidateQueries({ queryKey: ["vibe-feed-preferences"] });
      // The feed itself reads the stored preferences, so it is refetched.
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      setOpen(false);
      toast({ title: "Feed preferences saved", description: "Your Baddie Reels feed now follows them." });
    } catch {
      toast({ title: "Preferences weren't saved", description: "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    setSaving(true);
    try {
      const result = await prefsCall({ action: "reset" });
      setDraft(result?.preferences || EMPTY);
      await queryClient.invalidateQueries({ queryKey: ["vibe-feed-preferences"] });
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      setOpen(false);
      toast({ title: "Feed preferences reset" });
    } catch {
      toast({ title: "Couldn't reset preferences", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return <>
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="vp-masthead-link inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold"
      aria-label="Feed preferences"
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Feed
    </button>
    <Sheet open={open} onOpenChange={setOpen}>
      {/* `dark` travels with the portal so the panel keeps its dark tokens. */}
      <SheetContent side="bottom" className="vf-sheet dark max-h-[90svh] overflow-y-auto">
        <SheetTitle className="text-vibes-paper">Tune your Baddie Reels feed</SheetTitle>
        <SheetDescription className="mt-2 text-vibes-paper/60">
          Choose what you want to see more of, the formats you like, and the creators you want less of.
        </SheetDescription>

        {prefs.isPending ? <div className="grid place-items-center py-10" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-vibes-paper/60" aria-hidden="true" />
          <span className="sr-only">Loading preferences</span>
        </div> : <div className="mt-5 space-y-6 pb-4">
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-vibes-paper/50">See more of</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {TOPIC_OPTIONS.map(({ key, label }) => {
                const active = draft.topics.includes(key);
                return <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle("topics", key)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition ${active ? "border-vibes-pink bg-vibes-pink/15 text-vibes-paper" : "border-vibes-paper/20 text-vibes-paper/70"}`}
                >
                  {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />} {label}
                </button>;
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-vibes-paper/45">
              Matching vibes are lifted in For You. Creators you follow still come first.
            </p>
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-vibes-paper/50">Formats</h3>
            <div className="mt-2 space-y-2">
              {FORMAT_OPTIONS.map(({ key, label, hint }) => {
                const active = draft.content_types.includes(key);
                return <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle("content_types", key)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${active ? "border-vibes-pink/60 bg-vibes-pink/10" : "border-vibes-paper/15"}`}
                >
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${active ? "border-vibes-pink bg-vibes-pink text-vibes-black" : "border-vibes-paper/30"}`}>
                    {active && <Check className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-vibes-paper">{label}</span>
                    <span className="block text-[11px] text-vibes-paper/50">{hint}</span>
                  </span>
                </button>;
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-vibes-paper/45">
              Leave both unselected to see every format.
            </p>
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-vibes-paper/50">See less of</h3>
            {hiddenProfiles.length === 0
              ? <p className="mt-2 text-[12px] leading-relaxed text-vibes-paper/50">
                  No creators hidden. Open a vibe and choose “See fewer vibes like this” to hide its creator.
                </p>
              : <ul className="mt-2 space-y-2">
                  {hiddenProfiles.map((profile) => <li key={profile.profile_id} className="flex items-center justify-between gap-3 rounded-2xl border border-vibes-paper/15 px-3 py-2">
                    <span className="min-w-0 truncate text-sm text-vibes-paper">
                      {profile.display_name || (profile.username ? `@${profile.username}` : "Hidden creator")}
                    </span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setDraft((current) => ({
                        ...current,
                        hidden_creators: current.hidden_creators.filter((id) => id !== profile.profile_id),
                      }))}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-vibes-paper/20 px-3 text-[11px] font-semibold text-vibes-paper/75"
                    >
                      <X className="h-3 w-3" aria-hidden="true" /> Show again
                    </button>
                  </li>)}
                </ul>}
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-vibes-paper/50">Your interests</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {VIBE_INTERESTS.map(({ key, label }) => {
                const active = interests.includes(key);
                return <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(key)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold transition ${active ? "border-vibes-pink bg-vibes-pink/15 text-vibes-paper" : "border-vibes-paper/20 text-vibes-paper/70"}`}
                >
                  {active && <Check className="h-3 w-3" aria-hidden="true" />} {label}
                </button>;
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-vibes-paper/45">
              These are the interests you picked when you joined. Change them any time.
            </p>
          </section>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => persist(draft)}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-vibes-pink text-sm font-bold text-vibes-black disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Save preferences"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={reset}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-vibes-paper/20 px-4 text-sm font-semibold text-vibes-paper/75"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
            </button>
          </div>
        </div>}
      </SheetContent>
    </Sheet>
  </>;
}