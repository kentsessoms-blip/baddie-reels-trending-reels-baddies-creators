import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Upload, Palette, Type, Layout, Sparkles, Image as ImageIcon } from "lucide-react";
import ProfilePreview from "@/components/ProfilePreview";
import { PRESETS, GRADIENTS, FONTS, applyPreset, getFontFamily } from "@/lib/profileTheme";

const BTN_STYLES = [
  { id: "solid", label: "Solid" },
  { id: "outline", label: "Outline" },
  { id: "pill", label: "Pill" },
  { id: "glass", label: "Glass" },
];
const LAYOUTS = [
  { id: "stack", label: "Stacked" },
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];
const ANIMATIONS = [
  { id: "none", label: "None" },
  { id: "fade", label: "Fade" },
  { id: "slide-up", label: "Slide up" },
  { id: "zoom", label: "Zoom" },
  { id: "bounce", label: "Bounce" },
];

function Section({ icon: Icon, title, children }) {
  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-white/80 mb-3">
        <Icon className="w-4 h-4 text-fuchsia-400" /> {title}
      </h3>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
        active ? "bg-fuchsia-500/20 border-fuchsia-500/50 text-white" : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/20"
      }`}
    >
      {children}
    </button>
  );
}

export default function ThemeStudio({ profile, onSaved }) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => setDraft(profile), [profile]);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const pickPreset = (key) => set({ ...applyPreset(key), theme_preset: key });

  const uploadBg = async (file, isVideo) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set({ background_url: file_url, background_type: isVideo ? "video" : "image" });
      toast({ title: "Background uploaded" });
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await base44.entities.BaddieProfile.update(draft.id, {
        theme_preset: draft.theme_preset || "custom",
        theme_color: draft.theme_color,
        background_type: draft.background_type,
        background_url: draft.background_url,
        gradient: draft.gradient,
        button_style: draft.button_style,
        font: draft.font,
        layout_mode: draft.layout_mode,
        animation: draft.animation,
        dark_mode: draft.dark_mode,
      });
      onSaved(updated);
      toast({ title: "Theme saved — looking 🔥" });
    } catch (e) {
      toast({ title: "Failed to save theme", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const isProLocked = !profile.is_pro;
  const premiumPresets = ["neon", "luxury"];

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      {/* Controls */}
      <div className="space-y-4 order-2 lg:order-1">
        <Section icon={Sparkles} title="Curated presets">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {Object.entries(PRESETS).map(([key, p]) => {
              const locked = isProLocked && premiumPresets.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => !locked && pickPreset(key)}
                  disabled={locked}
                  className={`relative text-left p-3 rounded-xl border transition ${
                    draft.theme_preset === key ? "border-fuchsia-500/60 bg-fuchsia-500/10" : "border-white/10 bg-white/5 hover:border-white/20"
                  } ${locked ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <div className="h-10 rounded-lg mb-2" style={{ background: p.gradient || p.theme_color }} />
                  <p className="text-xs font-semibold text-white">{p.label}</p>
                  <p className="text-[10px] text-white/40">{p.desc}</p>
                  {locked && <span className="absolute top-1.5 right-1.5 text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">PRO</span>}
                </button>
              );
            })}
          </div>
        </Section>

        <Section icon={ImageIcon} title="Background">
          <div className="flex flex-wrap gap-2 mb-3">
            {["none", "gradient", "image", "video"].map((t) => (
              <Chip key={t} active={draft.background_type === t} onClick={() => set({ background_type: t })}>
                {t === "none" ? "Default" : t.charAt(0).toUpperCase() + t.slice(1)}
              </Chip>
            ))}
          </div>
          {draft.background_type === "gradient" && (
            <div className="grid grid-cols-4 gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  onClick={() => set({ gradient: g })}
                  className={`h-10 rounded-lg border ${draft.gradient === g ? "border-fuchsia-500 ring-2 ring-fuchsia-500/40" : "border-white/10"}`}
                  style={{ background: g }}
                />
              ))}
              <Input
                value={draft.gradient || ""}
                onChange={(e) => set({ gradient: e.target.value })}
                placeholder="custom CSS gradient"
                className="col-span-4 bg-white/5 border-white/10"
              />
            </div>
          )}
          {(draft.background_type === "image" || draft.background_type === "video") && (
            <div className="space-y-2">
              <label className="flex items-center justify-center gap-2 py-6 rounded-xl border-2 border-dashed border-white/15 cursor-pointer hover:border-fuchsia-500/50 transition">
                <span className="text-sm text-white/60 flex items-center gap-2">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload {draft.background_type}
                </span>
                <input
                  type="file"
                  accept={draft.background_type === "video" ? "video/*" : "image/*"}
                  className="hidden"
                  onChange={(e) => uploadBg(e.target.files[0], draft.background_type === "video")}
                />
              </label>
              {draft.background_url && (
                <Input
                  value={draft.background_url}
                  onChange={(e) => set({ background_url: e.target.value })}
                  placeholder="or paste a URL"
                  className="bg-white/5 border-white/10"
                />
              )}
            </div>
          )}
        </Section>

        <Section icon={Palette} title="Color & buttons">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={draft.theme_color || "#ec4899"}
                onChange={(e) => set({ theme_color: e.target.value })}
                className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
              />
              <Input
                value={draft.theme_color || ""}
                onChange={(e) => set({ theme_color: e.target.value })}
                className="bg-white/5 border-white/10 max-w-[140px]"
              />
            </div>
            <div>
              <Label className="text-white/50 text-xs mb-1.5 block">Button style</Label>
              <div className="flex flex-wrap gap-2">
                {BTN_STYLES.map((b) => (
                  <Chip key={b.id} active={draft.button_style === b.id} onClick={() => set({ button_style: b.id })}>
                    {b.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </Section>

        <Section icon={Type} title="Typography">
          <div className="flex flex-wrap gap-2">
            {Object.entries(FONTS).map(([key, f]) => (
              <Chip key={key} active={draft.font === key} onClick={() => set({ font: key })}>
                <span style={{ fontFamily: f.stack }}>{f.label}</span>
              </Chip>
            ))}
          </div>
        </Section>

        <Section icon={Layout} title="Layout & motion">
          <div className="space-y-3">
            <div>
              <Label className="text-white/50 text-xs mb-1.5 block">Layout</Label>
              <div className="flex flex-wrap gap-2">
                {LAYOUTS.map((l) => (
                  <Chip key={l.id} active={draft.layout_mode === l.id} onClick={() => set({ layout_mode: l.id })}>
                    {l.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-white/50 text-xs mb-1.5 block">Entrance animation</Label>
              <div className="flex flex-wrap gap-2">
                {ANIMATIONS.map((a) => (
                  <Chip key={a.id} active={draft.animation === a.id} onClick={() => set({ animation: a.id })}>
                    {a.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <Label className="text-white/70 text-sm">Dark mode</Label>
              <Switch checked={!!draft.dark_mode} onCheckedChange={(v) => set({ dark_mode: v })} />
            </div>
          </div>
        </Section>

        <Button onClick={save} disabled={saving} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save theme"}
        </Button>
      </div>

      {/* Live preview */}
      <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit">
        <p className="text-xs uppercase tracking-widest text-white/30 mb-3 text-center">Live preview</p>
        <ProfilePreview profile={draft} />
      </div>
    </div>
  );
}