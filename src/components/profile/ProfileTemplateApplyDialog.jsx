import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FONTS } from "@/lib/profileTheme";

const LAYOUT_LABELS = { stack: "stacked", grid: "two-up grid", list: "list" };
const BUTTON_LABELS = { solid: "solid", outline: "outline", pill: "pill", glass: "glass", verified_baddie: "verified", default: "glass" };

// Applying a template rewrites the profile's look and files every link into the
// template's sections, so the creator sees exactly what changes first.
export default function ProfileTemplateApplyDialog({ open, onOpenChange, template, plan, premium, applying, onConfirm }) {
  if (!template) return null;
  const social = plan.sections.find((section) => section.category === "social");
  const hiddenByFreePlan = !premium && social && social.count > 5 ? social.count - 5 : 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="border-white/10 bg-[#12101a] text-white">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">Apply {template.label}?</AlertDialogTitle>
          <AlertDialogDescription className="text-white/55">
            This sets the look of your Baddie profile and groups your links into its sections. Nothing is deleted — your links, photos and bio stay yours.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 text-sm">
          <div>
            <p className="mb-1 text-xs uppercase tracking-widest text-white/30">Theme</p>
            <p className="text-white/70">
              {LAYOUT_LABELS[template.style.layout_mode] || "stacked"} layout · {FONTS[template.style.font]?.label || "System"} · {BUTTON_LABELS[template.style.button_style] || "solid"} buttons · {template.style.theme_color} accent
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs uppercase tracking-widest text-white/30">Link sections</p>
            {plan.updates.length === 0 ? (
              <p className="text-white/50">You have no links yet — the sections will appear as you add links.</p>
            ) : (
              <ul className="space-y-1.5">
                {plan.sections.map((section) => (
                  <li key={section.category} className="text-white/60">
                    <span className={section.count ? "text-white/85" : "text-white/35"}>{section.title}</span>
                    {section.count > 0 && (
                      <span className="text-white/45">
                        {" — "}
                        {section.labels.join(", ")}
                        {section.count > section.labels.length ? ` +${section.count - section.labels.length} more` : ""}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="text-[11px] leading-snug text-white/45">
            Smart ordering switches off so your sections appear in this order.
            {plan.promos > 0 ? ` Your ${plan.promos} promo card${plan.promos === 1 ? "" : "s"} stay${plan.promos === 1 ? "s" : ""} and move below the sections.` : ""}
          </p>

          {hiddenByFreePlan > 0 && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] leading-snug text-amber-200/90">
              Free plan shows 5 social links. This template files {social.count} links into Social, so {hiddenByFreePlan} stay saved but hidden until you upgrade.
            </p>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel className="border-white/15 bg-transparent text-white/70 hover:bg-white/10 hover:text-white">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => { event.preventDefault(); onConfirm(); }}
            disabled={applying}
            className="bg-fuchsia-500 text-white hover:bg-fuchsia-400"
          >
            {applying ? "Applying…" : "Apply template"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}