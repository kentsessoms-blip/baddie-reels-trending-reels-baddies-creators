import React from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";
import { Image } from "@/components/ui/image";

// Reorder and quick-edit the creator's own link blocks. Order is the only
// thing this list writes on reorder; the text fields save on blur.
export default function LinkOrderList({ links, onMove, onEdit, onToggle }) {
  if (!links.length) {
    return <p className="text-sm text-white/40">No link blocks yet. Add them from your dashboard link manager.</p>;
  }
  return (
    <ul className="space-y-2">
      {links.map((link, index) => (
        <li key={link.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/10 text-base">
              {link.custom_image ? (
                <Image src={link.custom_image} alt="" className="h-full w-full object-cover" fittingType="fill" />
              ) : (
                link.icon || "🔗"
              )}
            </span>
            <input
              defaultValue={link.label || ""}
              onBlur={(event) => onEdit(link, { label: event.target.value })}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-transparent px-2 py-1.5 text-sm font-semibold text-white focus:border-fuchsia-400 focus:outline-none"
              aria-label="Link title"
            />
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 disabled:opacity-25">
                <ArrowUp size={14} />
              </button>
              <button type="button" onClick={() => onMove(index, 1)} disabled={index === links.length - 1} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 disabled:opacity-25">
                <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => onToggle(link)} aria-label={link.enabled === false ? "Show link" : "Hide link"} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70">
                {link.enabled === false ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <input
            defaultValue={link.subtitle || ""}
            placeholder="Subtitle"
            onBlur={(event) => onEdit(link, { subtitle: event.target.value })}
            className="mt-2 w-full rounded-lg border border-white/10 bg-transparent px-2 py-1.5 text-xs text-white/70 placeholder:text-white/25 focus:border-fuchsia-400 focus:outline-none"
            aria-label="Link subtitle"
          />
        </li>
      ))}
    </ul>
  );
}