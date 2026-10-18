import React, { useState } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { callAi, describeAiError } from "@/lib/aiClient";

export default function ProfileAiHelper({ profile, onApply }) {
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const createDraft = async () => {
    setBusy(true); setError("");
    const result = await callAi({
      feature: "bio",
      profile_id: profile.id,
      answers: { name: profile.display_name, craft: profile.occupation, vibe: profile.theme_preset, current_bio: profile.bio },
    });
    if (result.ok) setDraft(result.data.output);
    else setError(describeAiError(result.code) || result.message || "Jasmine could not create a draft right now.");
    setBusy(false);
  };
  return <section className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/[0.06] p-5" aria-label="Jasmine profile helper">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-fuchsia-300" /> Ask Jasmine for profile ideas</h3><p className="mt-1 text-xs leading-relaxed text-white/60">Get a bio draft and a theme suggestion from the details already in your profile. Nothing changes until you apply it and save.</p></div>
      <Button type="button" onClick={createDraft} disabled={busy} className="rounded-full bg-fuchsia-500 text-white hover:bg-fuchsia-400">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create ideas"}</Button>
    </div>
    {error && <p className="mt-3 text-sm text-rose-200">{error}</p>}
    {draft && <div className="mt-4 space-y-3 border-t border-fuchsia-300/15 pt-4">
      <div><p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-200">Bio draft</p><p className="mt-1 text-sm text-white/85">{draft.bio}</p><Button type="button" size="sm" variant="outline" onClick={() => onApply({ bio: draft.bio, display_name: draft.display_name })} className="mt-2 border-white/20 bg-transparent text-white hover:bg-white/10"><Check className="h-3.5 w-3.5" /> Apply bio</Button></div>
      {draft.theme && <div><p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-200">Theme suggestion</p><p className="mt-1 text-sm text-white/85">{draft.theme.preset} · {draft.theme.reason}</p><Button type="button" size="sm" variant="outline" onClick={() => onApply({ theme_preset: draft.theme.preset, theme_color: draft.theme.color })} className="mt-2 border-white/20 bg-transparent text-white hover:bg-white/10"><Check className="h-3.5 w-3.5" /> Apply theme</Button></div>}
    </div>}
  </section>;
}