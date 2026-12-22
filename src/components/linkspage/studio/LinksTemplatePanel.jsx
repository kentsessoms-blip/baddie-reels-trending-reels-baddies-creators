import React from "react";
import { Loader2, Save, Trash2, Wand2 } from "lucide-react";

// Saved link page looks. A template carries the design settings only, so the
// creator can stamp the same look onto any of their profiles.
export default function LinksTemplatePanel({ templates, name, onNameChange, onSave, onApply, onDelete, saving }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h2 className="mb-1 text-sm font-bold">Templates</h2>
      <p className="mb-3 text-xs text-white/40">Save this page's design, then apply it to any of your profiles.</p>
      <form
        onSubmit={(event) => { event.preventDefault(); onSave(); }}
        className="flex gap-2"
      >
        <input
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Template name"
          maxLength={60}
          aria-label="Template name"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/25 focus:border-fuchsia-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-fuchsia-500 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save
        </button>
      </form>

      {templates.length > 0 && (
        <ul className="mt-3 space-y-2">
          {templates.map((template) => (
            <li key={template.id} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm text-white/80">{template.name}</span>
              <button
                type="button"
                onClick={() => onApply(template)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] font-semibold text-white/75 hover:border-fuchsia-400/60 hover:text-white"
              >
                <Wand2 size={12} /> Apply
              </button>
              <button
                type="button"
                onClick={() => onDelete(template)}
                aria-label={`Delete template ${template.name}`}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-white/40 hover:text-rose-300"
              >
                <Trash2 size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}