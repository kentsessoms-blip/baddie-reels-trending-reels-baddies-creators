import React from "react";
import { Check, LockKeyhole } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/baddieServices";
import { FONTS } from "@/lib/profileTheme";

const LAYOUT_LABELS = { stack: "Stacked", grid: "Grid", list: "List" };

// One template in the library: the look at a glance plus the sections it sets up.
export default function ProfileTemplateCard({ template, selected, locked, applied, onSelect }) {
  const { style, groups } = template;
  const swatch = style.gradient || style.theme_color || "#ec4899";
  const sections = groups.map((group) => CATEGORY_LABELS[group.category] || group.category).join(" · ");

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`rounded-2xl border p-3.5 text-left transition ${
        selected ? "border-fuchsia-500/60 bg-fuchsia-500/10" : "border-white/10 bg-white/5 hover:border-white/25"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="h-11 w-11 shrink-0 rounded-xl border border-white/15" style={{ background: swatch }} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <span className="truncate">{template.label}</span>
            {locked && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                <LockKeyhole className="h-2.5 w-2.5" /> PRO
              </span>
            )}
            {applied && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug text-white/45">{template.tagline}</span>
        </span>
      </div>
      <p className="mt-2.5 text-[10px] uppercase tracking-widest text-white/30">
        {LAYOUT_LABELS[style.layout_mode] || "Stacked"} · {FONTS[style.font]?.label || "System"}
      </p>
      <p className="mt-1 text-[11px] leading-snug text-white/50">{sections}</p>
    </button>
  );
}