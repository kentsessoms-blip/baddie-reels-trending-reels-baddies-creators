import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";

const BLANK_METRIC = { label: "", value: "" };
const textarea = "min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm";

// The creator writes their own media kit. Every number is typed by them; the
// app never calculates or invents audience figures.
export default function MediaKitEditor({ profile, kit, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    headline: kit?.headline || "",
    pitch: kit?.pitch || "",
    audience_note: kit?.audience_note || "",
    metrics: Array.isArray(kit?.metrics) && kit.metrics.length
      ? kit.metrics.map((metric) => ({ label: metric.label || "", value: metric.value || "" }))
      : [{ ...BLANK_METRIC }],
    deliverables: Array.isArray(kit?.deliverables) ? kit.deliverables.join(", ") : "",
    rate_note: kit?.rate_note || "",
    contact_email: kit?.contact_email || "",
    visible: kit?.visible !== false,
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const setMetric = (index, key, value) =>
    setForm((current) => ({
      ...current,
      metrics: current.metrics.map((metric, position) => (position === index ? { ...metric, [key]: value } : metric)),
    }));

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      headline: form.headline.trim().slice(0, 120),
      pitch: form.pitch.trim().slice(0, 1200),
      audience_note: form.audience_note.trim().slice(0, 400),
      metrics: form.metrics
        .map((metric) => ({ label: metric.label.trim().slice(0, 40), value: metric.value.trim().slice(0, 40) }))
        .filter((metric) => metric.label && metric.value),
      deliverables: form.deliverables
        .split(",")
        .map((item) => item.trim().slice(0, 80))
        .filter(Boolean),
      rate_note: form.rate_note.trim().slice(0, 300),
      contact_email: form.contact_email.trim().slice(0, 254),
      visible: !!form.visible,
    };
    try {
      const saved = kit?.id
        ? await base44.entities.ProfileMediaKit.update(kit.id, payload)
        : await base44.entities.ProfileMediaKit.create(payload);
      onSaved(saved);
    } catch (e) {
      setError("Your media kit couldn't be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl border border-white/12 bg-white/[0.03] p-4">
      <h3 className="text-sm font-bold text-white">Edit media kit</h3>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">Headline</Label>
        <Input maxLength={120} value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Beauty creator making GRWM content for 20-somethings" />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">Who you are and what you make</Label>
        <textarea className={textarea} maxLength={1200} rows={4} value={form.pitch} onChange={(e) => set("pitch", e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-white/60">Key numbers (your own figures)</Label>
        {form.metrics.map((metric, index) => (
          <div key={index} className="flex gap-2">
            <Input className="flex-1" maxLength={40} placeholder="Followers" value={metric.label} onChange={(e) => setMetric(index, "label", e.target.value)} />
            <Input className="w-24" maxLength={40} placeholder="48K" value={metric.value} onChange={(e) => setMetric(index, "value", e.target.value)} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove number"
              onClick={() => setForm((current) => ({ ...current, metrics: current.metrics.filter((_, position) => position !== index) }))}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="bg-transparent" onClick={() => set("metrics", [...form.metrics, { ...BLANK_METRIC }])}>
          <Plus className="h-3.5 w-3.5" /> Add a number
        </Button>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">What you offer brands (comma separated)</Label>
        <Input maxLength={400} value={form.deliverables} onChange={(e) => set("deliverables", e.target.value)} placeholder="Reels, Story set, UGC, Event appearance" />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">Audience note</Label>
        <textarea className={textarea} maxLength={400} rows={3} value={form.audience_note} onChange={(e) => set("audience_note", e.target.value)} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-xs text-white/60">Rates or budget note</Label>
          <Input maxLength={300} value={form.rate_note} onChange={(e) => set("rate_note", e.target.value)} placeholder="Starting at $500 per reel" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-white/60">Business email</Label>
          <Input type="email" maxLength={254} value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} placeholder="bookings@example.com" />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-white/70">
        <input type="checkbox" checked={!!form.visible} onChange={(e) => set("visible", e.target.checked)} /> Publish on my profile
      </label>

      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save media kit"}</Button>
        <Button type="button" variant="outline" className="bg-transparent" disabled={busy} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}