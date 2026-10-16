import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Save, X } from "lucide-react";
import { detectReelClient, REEL_PLATFORM_META, REEL_PLATFORM_SUPPORTED } from "@/lib/reels";

// Shared add/edit form for a vibe link. Phase 1 posts a link — there is no
// upload field here by design (video uploads stay disabled).

export default function ReelEditorForm({ initial = null, native = false, saving = false, onSubmit, onCancel, submitLabel = "Add vibe" }) {
  const [draft, setDraft] = useState({
    url: initial?.url || "",
    title: initial?.title || initial?.label || "",
    thumbnail: initial?.thumbnail || initial?.reel_thumbnail || "",
    theme: initial?.theme || initial?.subtitle || "lifestyle",
    caption: initial?.caption || initial?.description || "",
  });

  const detected = detectReelClient(draft.url);
  const meta = detected ? REEL_PLATFORM_META[detected.platform] : null;
  const showUrlWarning = draft.url.trim().length > 8 && !detected;

  const submit = (event) => {
    event.preventDefault();
    if (!native && !detected) return;
    onSubmit({ url: draft.url.trim(), title: draft.title.trim(), thumbnail: draft.thumbnail.trim(), caption: draft.caption.trim(), theme: draft.theme, platform: detected?.platform });
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-fuchsia-500/30 bg-white/5 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-white/90">{initial ? "Edit vibe" : "Add a vibe"}</p>
        {onCancel && (
          <button type="button" onClick={onCancel} aria-label="Close" className="text-white/40 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!native && <div>
        <Label className="text-xs">Video link</Label>
        <Input
          required
          value={draft.url}
          onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
          placeholder="https://www.tiktok.com/@you/video/…"
          className="mt-1.5 border-white/10 bg-white/5"
        />
        <p className="mt-1.5 text-[11px] text-white/45">
          {meta ? (
            <span className="font-semibold" style={{ color: meta.color }}>
              {meta.label} detected
            </span>
          ) : showUrlWarning ? (
            `Paste a full ${REEL_PLATFORM_SUPPORTED} link.`
          ) : (
            `Works with ${REEL_PLATFORM_SUPPORTED} links.`
          )}
        </p>
      </div>}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="text-xs">Theme</Label>
          <select value={draft.theme} onChange={(e) => setDraft((d) => ({ ...d, theme: e.target.value }))} className="mt-1.5 flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white">
            <option value="lifestyle">Lifestyle</option><option value="business">Business</option><option value="beauty">Beauty</option>
          </select>
        </div>
        <div>
          <Label className="text-xs">Title (optional)</Label>
          <Input
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder="Get ready with me"
            className="mt-1.5 border-white/10 bg-white/5"
          />
        </div>
        <div>
          <Label className="text-xs">Caption and #hashtags</Label>
          <Input value={draft.caption} onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))} maxLength={1000} placeholder="A little context #beauty" className="mt-1.5 border-white/10 bg-white/5" />
        </div>
        <div>
          <Label className="text-xs">Thumbnail image URL (optional)</Label>
          <Input
            value={draft.thumbnail}
            onChange={(e) => setDraft((d) => ({ ...d, thumbnail: e.target.value }))}
            placeholder="https://…"
            className="mt-1.5 border-white/10 bg-white/5"
          />
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-white/40">
        YouTube video links fill in their own thumbnail. TikTok and Instagram don’t publish one, so those cards use an
        image you paste here or a gradient in your theme colour.
      </p>

      <Button type="submit" disabled={saving || (!native && !detected)} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : initial ? <><Save className="mr-1 h-4 w-4" /> {submitLabel}</> : <><Plus className="mr-1 h-4 w-4" /> {submitLabel}</>}
      </Button>
    </form>
  );
}