import React from "react";
import { PALETTES, PALETTE_KEYS, FONT_PAIRS, FONT_PAIR_KEYS, BUTTON_SHAPES, BUTTON_SHAPE_KEYS, LAYOUTS, LAYOUT_KEYS, GRADIENTS } from "@/lib/linksPage/themes";
import { LANGUAGES, LANGUAGE_KEYS } from "@/lib/linksPage/i18n";

const label = "text-[11px] font-bold uppercase tracking-[0.16em] text-white/40";

function Group({ title, children }) {
  return (
    <div className="space-y-2">
      <p className={label}>{title}</p>
      {children}
    </div>
  );
}

export default function DesignControls({ settings, onChange }) {
  const set = (patch) => onChange({ ...settings, ...patch });

  return (
    <div className="space-y-6">
      <Group title="Layout">
        <div className="grid grid-cols-4 gap-2">
          {LAYOUT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ layout: key })}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${settings.layout === key ? "border-fuchsia-400 bg-fuchsia-500/15 text-white" : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25"}`}
            >
              {LAYOUTS[key].label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Palette">
        <div className="grid grid-cols-4 gap-2">
          {PALETTE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ palette: key, accent: "" })}
              aria-label={`${key} palette`}
              className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${settings.palette === key ? "border-fuchsia-400 text-white" : "border-white/10 text-white/60 hover:border-white/25"}`}
            >
              <span className="h-4 w-4 rounded-full border border-white/20" style={{ background: PALETTES[key].accent }} />
              {key}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Font pair">
        <div className="grid grid-cols-2 gap-2">
          {FONT_PAIR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ font_pair: key })}
              className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${settings.font_pair === key ? "border-fuchsia-400 bg-fuchsia-500/10 text-white" : "border-white/10 text-white/60 hover:border-white/25"}`}
              style={{ fontFamily: FONT_PAIRS[key].heading }}
            >
              {FONT_PAIRS[key].label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Button shape">
        <div className="grid grid-cols-4 gap-2">
          {BUTTON_SHAPE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ button_shape: key })}
              className={`border px-2 py-2 text-[11px] font-semibold transition ${settings.button_shape === key ? "border-fuchsia-400 text-white" : "border-white/10 text-white/60"}`}
              style={{ borderRadius: `${BUTTON_SHAPES[key].radius}px` }}
            >
              {BUTTON_SHAPES[key].label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Accent colour">
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={settings.accent || "#ff1493"}
            onChange={(event) => set({ accent: event.target.value })}
            className="h-10 w-14 cursor-pointer rounded-lg border border-white/15 bg-transparent"
            aria-label="Custom accent colour"
          />
          <button type="button" onClick={() => set({ accent: "" })} className="text-xs font-semibold text-white/50 hover:text-white">
            Use palette default
          </button>
        </div>
      </Group>

      <Group title="Background">
        <div className="flex gap-2">
          {["solid", "gradient", "photo"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ background_type: key })}
              className={`flex-1 rounded-xl border px-2 py-2 text-xs font-semibold capitalize transition ${settings.background_type === key ? "border-fuchsia-400 bg-fuchsia-500/10 text-white" : "border-white/10 text-white/60"}`}
            >
              {key}
            </button>
          ))}
        </div>
        {settings.background_type === "solid" && (
          <input
            type="color"
            value={settings.background_color || "#08080a"}
            onChange={(event) => set({ background_color: event.target.value })}
            className="h-10 w-14 cursor-pointer rounded-lg border border-white/15 bg-transparent"
            aria-label="Background colour"
          />
        )}
        {settings.background_type === "gradient" && (
          <div className="grid grid-cols-6 gap-2">
            {GRADIENTS.map((gradient) => (
              <button
                key={gradient}
                type="button"
                onClick={() => set({ background_gradient: gradient })}
                aria-label="Background gradient"
                className={`h-9 rounded-lg border ${settings.background_gradient === gradient ? "border-fuchsia-400" : "border-white/15"}`}
                style={{ background: gradient }}
              />
            ))}
          </div>
        )}
        {settings.background_type === "photo" && (
          <input
            type="url"
            placeholder="https://…"
            value={settings.background_url || ""}
            onChange={(event) => set({ background_url: event.target.value })}
            className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
          />
        )}
      </Group>

      <Group title="Hero image or video">
        <input
          type="url"
          placeholder="https://…"
          value={settings.hero_url || ""}
          onChange={(event) => set({ hero_url: event.target.value })}
          className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
        />
        <div className="flex gap-2">
          {["image", "video"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => set({ hero_type: key })}
              className={`flex-1 rounded-xl border px-2 py-1.5 text-xs font-semibold capitalize ${settings.hero_type === key ? "border-fuchsia-400 text-white" : "border-white/10 text-white/60"}`}
            >
              {key}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Heritage or location chip">
        <input
          type="text"
          maxLength={60}
          placeholder="e.g. Haitian, Atlanta"
          value={settings.chip_text || ""}
          onChange={(event) => set({ chip_text: event.target.value })}
          className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
        />
      </Group>

      <Group title="Language">
        <select
          value={settings.language || "en"}
          onChange={(event) => set({ language: event.target.value })}
          className="w-full rounded-xl border border-white/12 bg-[#121214] px-3 py-2 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
        >
          {LANGUAGE_KEYS.map((key) => (
            <option key={key} value={key}>{LANGUAGES[key].native}</option>
          ))}
        </select>
      </Group>
    </div>
  );
}