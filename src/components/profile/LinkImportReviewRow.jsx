import React from "react";
import { Input } from "@/components/ui/input";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";
import { ServiceBadge } from "@/lib/serviceIcons";
import { X } from "lucide-react";

// One link found in the pasted data: rename it, re-file it, or drop it.
export default function LinkImportReviewRow({ row, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2">
      <ServiceBadge link={{ url: row.url, icon: row.icon }} size={30} />
      <div className="min-w-0 flex-1">
        <Input
          value={row.label}
          onChange={(event) => onChange({ label: event.target.value })}
          aria-label="Link label"
          maxLength={80}
          className="h-8 bg-white/5 border-white/10 text-sm"
        />
        <p className="mt-1 truncate text-[11px] text-white/35">{row.url.replace(/^https?:\/\//, "")}</p>
      </div>
      <select
        value={row.category}
        onChange={(event) => onChange({ category: event.target.value })}
        aria-label="Link section"
        className="hidden sm:block max-w-[130px] rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs"
      >
        {CATEGORY_ORDER.map((category) => (
          <option key={category} value={category} className="bg-[#1a1a24]">
            {CATEGORY_LABELS[category]}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${row.label}`}
        className="rounded-lg p-2 text-white/30 transition hover:bg-white/10 hover:text-rose-300"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}