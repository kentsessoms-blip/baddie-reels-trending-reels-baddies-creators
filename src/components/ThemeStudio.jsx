import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Upload, Palette, Type, Layout, Sparkles, Image as ImageIcon, SlidersHorizontal, ImagePlus, Circle, Layers } from "lucide-react";
import ProfilePreview from "@/components/ProfilePreview";
import LinkThumbnails from "@/components/LinkThumbnails";
import { PRESETS, GRADIENTS, FONTS, applyPreset, getFontFamily, parseGradient, composeGradient, contrastRatio, hasGoodContrast } from "@/lib/profileTheme";
import { AlertTriangle } from "lucide-react";
import useDraftChanges from '@/components/dashboard/useDraftChanges';

const BTN_STYLES = [
  { id: "solid", label: "Solid" },
  { id: "outline", label: "Outline" },
  { id: "pill", label: "Pill" },
  { id: "glass", label: "Glass" },
  { id: "verified_baddie", label: "Verified Baddie" },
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

const BG_TYPES = [
  { id: "none", label: "Default" },
  { id: "color", label: "Solid" },
  { id: "gradient", label: "Gradient" },
  { id: "image", label: "Image" },
  { id: "video", label: "Video" },
];

const AVATAR_BORDERS = [
  { id: "none", label: "None" },
  { id: "solid", label: "Solid" },
  { id: "gradient", label: "Gradient" },
  { id: "glow", label: "Glow" },
];

const COVER_OVERLAYS = [
  { id: "none", label: "None" },
  { id: "fade", label: "Fade" },
  { id: "tint", label: "Tint" },
  { id: "vignette", label: "Vignette" },
  { id: "blur", label: "Blur" },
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

export default function ThemeStudio({ profile, onSaved, onDirtyChange }) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  useDraftChanges(draft, profile, saving || uploading, onDirtyChange);

  useEffect(() => setDraft(profile), [profile]);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const [gStops, setGStops] = useState(() => parseGradient(profile.gradient)?.stops || ["#ec4899", "#8b5cf6"]);
  const [gAngle, setGAngle] = useState(() => parseGradient(profile.gradient)?.angle ?? 160);

  useEffect(() => {
    const p = parseGradient(draft.gradient);
    if (p) {
      setGStops(p.stops);
      setGAngle(p.angle);
    }
  }, [draft.gradient]);

  const updateStop = (i, val) => {
    const next = [...gStops];
    next[i] = val;
    setGStops(next);
    set({ gradient: composeGradient(gAngle, next) });
  };
  const addStop = () => {
    if (gStops.length >= 4) return;
    const next = [...gStops, gStops[gStops.length - 1]];
    setGStops(next);
    set({ gradient: composeGradient(gAngle, next) });
  };
  const removeStop = (i) => {
    if (gStops.length <= 2) return;
    const next = gStops.filter((_, idx) => idx !== i);
    setGStops(next);
    set({ gradient: composeGradient(gAngle, next) });
  };
  const updateAngle = (val) => {
    setGAngle(val);
    set({ gradient: composeGradient(val, gStops) });
  };

  const pickPreset = (key) => set({ ...applyPreset(key), theme_preset: key });
  const pickCustom = () => set({ theme_preset: "custom" });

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

  const uploadCover = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set({ cover_url: file_url });
      toast({ title: "Cover banner uploaded" });
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await base44.functions.invoke("saveProfile", {
        profileId: draft.id,
        fields: {
          theme_preset: draft.theme_preset || "custom",
          theme_color: draft.theme_color,
          cover_url: draft.cover_url,
          background_type: draft.background_type,
          background_url: draft.background_url,
          background_color: draft.background_color,
          gradient: draft.gradient,
          button_style: draft.button_style,
          button_bg_color: draft.button_bg_color,
          button_text_color: draft.button_text_color,
          button_radius: draft.button_radius,
          button_border: draft.button_border,
          avatar_border: draft.avatar_border,
          avatar_border_color: draft.avatar_border_color,
          cover_overlay: draft.cover_overlay,
          cover_overlay_color: draft.cover_overlay_color,
          cover_overlay_strength: draft.cover_overlay_strength,
          link_spacing: draft.link_spacing,
          font: draft.font,
          layout_mode: draft.layout_mode,
          animation: draft.animation,
          dark_mode: draft.dark_mode,
        },
      });
      onSaved(res.data?.profile);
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
          <button
            onClick={pickCustom}
            className={`mt-2.5 w-full text-left p-3 rounded-xl border transition ${
              draft.theme_preset === "custom" ? "border-fuchsia-500/60 bg-fuchsia-500/10" : "border-white/10 bg-white/5 hover:border-white/20"
            }`}
          >
            <div className="h-10 rounded-lg mb-2" style={{ background: "conic-gradient(from 0deg, #ec4899, #22d3ee, #d4af37, #ec4899)" }} />
            <p className="text-xs font-semibold text-white">Fully Custom</p>
            <p className="text-[10px] text-white/40">Manual control over every detail</p>
          </button>
        </Section>

        {draft.theme_preset === "custom" && (
          <Section icon={SlidersHorizontal} title="Custom buttons">
            <div className="space-y-4">
              <div>
                <Label className="text-white/50 text-xs mb-1.5 block">Button fill color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draft.button_bg_color || "#000000"}
                    onChange={(e) => set({ button_bg_color: e.target.value })}
                    className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                  />
                  <Input
                    value={draft.button_bg_color || ""}
                    onChange={(e) => set({ button_bg_color: e.target.value })}
                    placeholder="e.g. #000000"
                    className="bg-white/5 border-white/10 max-w-[140px]"
                  />
                </div>
              </div>
              <div>
                <Label className="text-white/50 text-xs mb-1.5 block">Button text color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draft.button_text_color || "#ffffff"}
                    onChange={(e) => set({ button_text_color: e.target.value })}
                    className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                  />
                  <Input
                    value={draft.button_text_color || ""}
                    onChange={(e) => set({ button_text_color: e.target.value })}
                    placeholder="e.g. #ffffff"
                    className="bg-white/5 border-white/10 max-w-[140px]"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-white/50 text-xs">Corner radius</Label>
                  <span className="text-xs text-white/50">{draft.button_radius ?? 16}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="28"
                  value={draft.button_radius ?? 16}
                  onChange={(e) => set({ button_radius: parseInt(e.target.value, 10) })}
                  className="w-full accent-fuchsia-500"
                />
              </div>
              <div>
                <Label className="text-white/50 text-xs mb-1.5 block">Button border</Label>
                <div className="flex gap-2">
                  <Chip active={!draft.button_border || draft.button_border === "none"} onClick={() => set({ button_border: "none" })}>None</Chip>
                  <Chip active={draft.button_border === "solid"} onClick={() => set({ button_border: "solid" })}>Solid</Chip>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-white/50 text-xs">Link spacing</Label>
                  <span className="text-xs text-white/50">{draft.link_spacing ?? 10}px</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="24"
                  value={draft.link_spacing ?? 10}
                  onChange={(e) => set({ link_spacing: parseInt(e.target.value, 10) })}
                  className="w-full accent-fuchsia-500"
                />
              </div>
              {(() => {
                const fg = draft.button_text_color || "#ffffff";
                const bg = draft.button_bg_color || "#000000";
                const ratio = contrastRatio(fg, bg);
                const ok = hasGoodContrast(fg, bg);
                if (ok) return null;
                return (
                  <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-200/90 leading-snug">
                      Low contrast ({ratio.toFixed(1)}:1). Pick a text color that stands out from the button fill for readability.
                    </p>
                  </div>
                );
              })()}
            </div>
          </Section>
        )}

        <Section icon={ImagePlus} title="Link thumbnails">
          <p className="text-xs text-white/40 mb-3">Upload a custom thumbnail for any link. Falls back to the service icon when none is set.</p>
          <LinkThumbnails profileId={profile.id} />
        </Section>

        <Section icon={ImageIcon} title="Cover banner">
          <div className="space-y-2">
            <div className="h-20 rounded-xl overflow-hidden bg-white/5 border border-white/10 grid place-items-center">
              {draft.cover_url ? <img src={draft.cover_url} alt="" className="w-full h-full object-cover" /> : <span className="text-xs text-white/30">No cover banner — a themed gradient shows by default</span>}
            </div>
            <label className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-white/15 cursor-pointer hover:border-fuchsia-500/50 transition">
              <span className="text-sm text-white/60 flex items-center gap-2">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload cover
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadCover(e.target.files[0])} />
            </label>
            {draft.cover_url && (
              <button onClick={() => set({ cover_url: "" })} className="text-xs text-white/40 hover:text-white/70">Remove cover banner</button>
            )}
          </div>
        </Section>

        <Section icon={Layers} title="Cover overlay">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {COVER_OVERLAYS.map((o) => (
                <Chip key={o.id} active={draft.cover_overlay === o.id} onClick={() => set({ cover_overlay: o.id })}>
                  {o.label}
                </Chip>
              ))}
            </div>
            {draft.cover_overlay === "tint" && (
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft.cover_overlay_color || draft.theme_color || "#ec4899"}
                  onChange={(e) => set({ cover_overlay_color: e.target.value })}
                  className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                />
                <Input
                  value={draft.cover_overlay_color || ""}
                  onChange={(e) => set({ cover_overlay_color: e.target.value })}
                  placeholder="Defaults to accent"
                  className="bg-white/5 border-white/10 max-w-[140px]"
                />
              </div>
            )}
            {draft.cover_overlay && draft.cover_overlay !== "none" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-white/50 text-xs">Strength</Label>
                  <span className="text-xs text-white/50">{draft.cover_overlay_strength ?? 55}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={draft.cover_overlay_strength ?? 55}
                  onChange={(e) => set({ cover_overlay_strength: parseInt(e.target.value, 10) })}
                  className="w-full accent-fuchsia-500"
                />
              </div>
            )}
          </div>
        </Section>

        <Section icon={Circle} title="Avatar border">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {AVATAR_BORDERS.map((b) => (
                <Chip key={b.id} active={draft.avatar_border === b.id} onClick={() => set({ avatar_border: b.id })}>
                  {b.label}
                </Chip>
              ))}
            </div>
            {draft.avatar_border && draft.avatar_border !== "none" && (
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft.avatar_border_color || draft.theme_color || "#ec4899"}
                  onChange={(e) => set({ avatar_border_color: e.target.value })}
                  className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                />
                <Input
                  value={draft.avatar_border_color || ""}
                  onChange={(e) => set({ avatar_border_color: e.target.value })}
                  placeholder="Defaults to accent"
                  className="bg-white/5 border-white/10 max-w-[140px]"
                />
              </div>
            )}
          </div>
        </Section>

        <Section icon={ImageIcon} title="Background">
          <div className="flex flex-wrap gap-2 mb-3">
            {BG_TYPES.map((t) => (
              <Chip key={t.id} active={draft.background_type === t.id} onClick={() => set({ background_type: t.id })}>
                {t.label}
              </Chip>
            ))}
          </div>
          {draft.background_type === "color" && (
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={draft.background_color || "#0b0b12"}
                onChange={(e) => set({ background_color: e.target.value })}
                className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
              />
              <Input
                value={draft.background_color || ""}
                onChange={(e) => set({ background_color: e.target.value })}
                placeholder="#0b0b12"
                className="bg-white/5 border-white/10 max-w-[140px]"
              />
            </div>
          )}
          {draft.background_type === "gradient" && (
            <div className="space-y-3">
              <div>
                <Label className="text-white/50 text-xs mb-1.5 block">Presets</Label>
                <div className="grid grid-cols-4 gap-2">
                  {GRADIENTS.map((g) => (
                    <button
                      key={g}
                      onClick={() => set({ gradient: g })}
                      className={`h-10 rounded-lg border ${draft.gradient === g ? "border-fuchsia-500 ring-2 ring-fuchsia-500/40" : "border-white/10"}`}
                      style={{ background: g }}
                    />
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/10">
                <Label className="text-white/50 text-xs mb-2 block">Custom gradient</Label>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {gStops.map((c, i) => (
                    <div key={i} className="relative">
                      <input
                        type="color"
                        value={c}
                        onChange={(e) => updateStop(i, e.target.value)}
                        className="w-10 h-10 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                      />
                      {gStops.length > 2 && (
                        <button
                          onClick={() => removeStop(i)}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {gStops.length < 4 && (
                    <button
                      onClick={addStop}
                      className="w-10 h-10 rounded-lg border border-dashed border-white/20 text-white/50 hover:border-fuchsia-500/50 hover:text-white text-lg leading-none"
                    >
                      +
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] text-white/40 w-10">Angle</span>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={gAngle}
                    onChange={(e) => updateAngle(parseInt(e.target.value, 10))}
                    className="flex-1 accent-fuchsia-500"
                  />
                  <span className="text-xs text-white/50 w-10 text-right">{gAngle}°</span>
                </div>
                <div
                  className="h-8 rounded-lg border border-white/10 mb-2"
                  style={{ background: draft.gradient }}
                />
                <Input
                  value={draft.gradient || ""}
                  onChange={(e) => set({ gradient: e.target.value })}
                  placeholder="or paste CSS"
                  className="bg-white/5 border-white/10"
                />
              </div>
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
            {draft.button_style === "solid" && !draft.button_bg_color && !hasGoodContrast("#ffffff", draft.theme_color || "#ec4899") && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-200/90 leading-snug">
                  White text on this accent may be hard to read. Choose a darker accent or switch to a custom button fill.
                </p>
              </div>
            )}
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