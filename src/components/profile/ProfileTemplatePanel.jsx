import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2, LockKeyhole, Wand2 } from "lucide-react";
import ProfilePreview from "@/components/ProfilePreview";

// The sticky column: the selected template previewed with the creator's own
// links already grouped the way applying it would group them, followed by the
// sections it creates and the apply action.
export default function ProfileTemplatePanel({ profile, links, template, plan, locked, applying, loading, applied, suggestions, onApply, onAddService }) {
  const preview = { ...profile, ...template.style, smart_links: false };
  // With no links yet the preview falls back to its samples, so the buttons and
  // section headings still show what the template will look like.
  const previewLinks = links && links.length ? links : undefined;

  return (
    <div className="space-y-4 lg:sticky lg:top-24">
      <p className="text-center text-xs uppercase tracking-widest text-white/30">Preview — {template.label}</p>
      {loading ? (
        <div className="grid h-80 place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-white/40" />
        </div>
      ) : (
        <ProfilePreview profile={preview} links={previewLinks} />
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="mb-2 text-xs uppercase tracking-widest text-white/30">Sections this creates</p>
        <ul className="space-y-1.5">
          {plan.sections.map((section) => (
            <li key={section.category} className="flex items-center justify-between gap-2 text-sm">
              <span className={section.count ? "text-white/80" : "text-white/35"}>{section.title}</span>
              <span className="shrink-0 text-xs text-white/40">
                {section.count ? `${section.count} link${section.count === 1 ? "" : "s"}` : "empty"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-[11px] leading-snug text-white/40">
          The theme, layout, font and sections come from this template. Smart ordering switches off so your sections show in this order.
        </p>
      </div>

      {locked ? (
        <Link
          to="/pricing"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <LockKeyhole className="h-4 w-4" /> Unlock with Premium
        </Link>
      ) : (
        <Button onClick={onApply} disabled={applying} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
          {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Wand2 className="mr-1.5 h-4 w-4" /> Apply to my profile</>}
        </Button>
      )}

      {applied && suggestions.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="mb-2 text-xs uppercase tracking-widest text-white/30">Fill your sections</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((service) => (
              <button
                key={service.key}
                type="button"
                onClick={() => onAddService(service)}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs transition hover:border-fuchsia-400/50 hover:bg-white/10"
              >
                {service.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}