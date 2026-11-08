import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { VIBE_INTERESTS } from "@/lib/vibeInterests";
import { toast } from "@/components/ui/use-toast";

async function interestsCall(payload) {
  const res = await base44.functions.invoke("saveVibeInterests", payload);
  return res?.data ?? res;
}

// The skippable cold-start step: pick what you want to see, and For You favours
// it. Saved on the member's own profile, so it can be changed later — nothing
// here is required and skipping leaves the feed exactly as it was.
export default function VibesInterestPicker() {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(false);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (!user?.id) return undefined;
    let live = true;
    setLoading(true);
    interestsCall({ action: "get" })
      .then((data) => { if (live && Array.isArray(data?.interests)) setSelected(data.interests); })
      .catch(() => {})
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [user?.id]);

  if (skipped) return null;

  const toggle = (key) => {
    setSavedAt(false);
    setSelected((current) => current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]);
  };

  const save = async () => {
    if (!user) {
      base44.auth.redirectToLogin("/vibes/welcome");
      return;
    }
    setSaving(true);
    try {
      const data = await interestsCall({ action: "save", interests: selected });
      if (data?.error) throw new Error(data.error);
      setSelected(data.interests || []);
      setSavedAt(true);
      toast({ title: "Interests saved", description: "For You now favours what you picked." });
    } catch {
      toast({ title: "Couldn't save your interests", description: "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return <section aria-labelledby="vw-interests-title" className="mx-auto w-full max-w-3xl px-5 py-10">
    <h2 id="vw-interests-title" className="font-vibes-display text-3xl leading-tight text-vibes-paper">What do you want to see?</h2>
    <p className="mt-2 max-w-md text-sm leading-relaxed text-vibes-paper/60">
      Pick a few and For You will lean that way. Optional — skip and you'll still see everything.
    </p>

    {loading ? <div className="mt-6 grid place-items-center py-6" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-vibes-paper/50" aria-hidden="true" />
      <span className="sr-only">Loading your interests</span>
    </div> : <div className="mt-5 flex flex-wrap gap-2">
      {VIBE_INTERESTS.map(({ key, label }) => {
        const active = selected.includes(key);
        return <button
          key={key}
          type="button"
          aria-pressed={active}
          onClick={() => toggle(key)}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition ${active ? "border-vibes-pink bg-vibes-pink/15 text-vibes-paper" : "border-vibes-paper/25 text-vibes-paper/75 hover:border-vibes-paper/50"}`}
        >
          {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />} {label}
        </button>;
      })}
    </div>}

    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={save}
        disabled={saving || loading}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-vibes-pink px-6 text-sm font-bold text-vibes-black disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : savedAt ? "Saved" : user ? "Save my interests" : "Sign up to save"}
      </button>
      <button type="button" onClick={() => setSkipped(true)} className="min-h-12 rounded-full px-4 text-sm font-semibold text-vibes-paper/60 hover:text-vibes-paper">
        Skip for now
      </button>
    </div>
  </section>;
}