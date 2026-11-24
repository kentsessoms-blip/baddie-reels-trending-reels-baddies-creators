import React from "react";
import { Link } from "react-router-dom";
import { Camera, PenLine, Upload } from "lucide-react";
import { VIBES_CREATE_ACTION_ORDER, vibesCreateHrefFor } from "@/lib/vibesCreateIntent";

// Compact creation shortcuts on the dashboard.
//
// They do NOT upload, record or publish anything themselves: each one opens the
// existing Baddie Reels composer in the matching mode, which owns the Mux upload,
// entitlement/quota checks, preview and the explicit submit. Keeping them as
// links (not inline handlers) is what preserves the canonical flow and the
// Browser Back button.
const ACTION_META = {
  upload: { label: "Upload video", icon: Upload, dark: true },
  record: { label: "Record video", icon: Camera, dark: true },
  link: { label: "Add vibe", icon: PenLine, dark: false },
};

export default function VibeCreateActions({ authenticated = true }) {
  return (
    <section aria-label="Create a Baddie Reel" className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h2 className="font-heading text-sm font-bold text-white/90">Create a Baddie Reel</h2>
      <p className="mt-0.5 text-[11px] leading-relaxed text-white/45">
        Upload or record a video, or add a link. Nothing posts until you review and submit it yourself.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {VIBES_CREATE_ACTION_ORDER.map((id) => {
          const meta = ACTION_META[id];
          const Icon = meta.icon;
          return (
            <Link
              key={id}
              to={vibesCreateHrefFor(id, authenticated)}
              className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-bold transition sm:w-auto ${
                meta.dark
                  ? "border border-bl-pink/40 bg-bl-panel text-bl-ivory hover:bg-bl-panel/80"
                  : "bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white hover:opacity-90"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" /> {meta.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}