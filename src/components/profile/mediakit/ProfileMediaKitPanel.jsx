import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { FileText, Loader2, Mail, Pencil } from "lucide-react";
import MediaKitEditor from "./MediaKitEditor";

// The creator's published media kit: the one panel a brand reads before
// reaching out. Everything shown here was written by the creator.
export default function ProfileMediaKitPanel({ profile, isOwner = false }) {
  const [kit, setKit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    base44.entities.ProfileMediaKit
      .filter({ profile_id: profile.id }, { limit: 1 })
      .then((page) => {
        if (active) setKit((page.items || [])[0] || null);
      })
      .catch(() => {
        if (active) setKit(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile.id]);

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-white/50" role="status">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading the media kit…
      </p>
    );
  }

  if (editing || (isOwner && !kit)) {
    return (
      <MediaKitEditor
        profile={profile}
        kit={kit}
        onSaved={(saved) => {
          setKit(saved);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const published = kit && kit.visible !== false;

  if (!published) {
    return (
      <div className="space-y-3">
        <div className="rtv-empty">
          <p className="rtv-empty-title"><FileText size={14} aria-hidden="true" /> No media kit yet</p>
          <p className="rtv-empty-body">
            {isOwner
              ? "A media kit gives brands your numbers, what you offer and how to reach you, all in one place."
              : `@${profile.username} hasn't published a media kit yet.`}
          </p>
        </div>
        {isOwner && (
          <Button type="button" onClick={() => setEditing(true)} className="w-full sm:w-auto">
            <Pencil className="h-4 w-4" /> Build my media kit
          </Button>
        )}
      </div>
    );
  }

  const metrics = Array.isArray(kit.metrics) ? kit.metrics.filter((metric) => metric.label && metric.value) : [];
  const deliverables = Array.isArray(kit.deliverables) ? kit.deliverables : [];

  return (
    <section className="space-y-4 rounded-2xl border border-white/12 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          {kit.headline && <h3 className="text-lg font-black leading-tight text-white">{kit.headline}</h3>}
          <p className="mt-1 text-[11px] uppercase tracking-widest text-white/40">
            Media kit · @{profile.username}
          </p>
        </div>
        {isOwner && (
          <Button type="button" variant="outline" size="sm" className="shrink-0 bg-transparent" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
        )}
      </div>

      {kit.pitch && <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/75">{kit.pitch}</p>}

      {metrics.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {metrics.map((metric, index) => (
            <div key={`${metric.label}-${index}`} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2.5">
              <p className="text-lg font-black leading-none text-white">{metric.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-white/45">{metric.label}</p>
            </div>
          ))}
        </div>
      )}

      {deliverables.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">What I offer</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {deliverables.map((item, index) => (
              <span key={`${item}-${index}`} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {kit.audience_note && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Audience</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-white/70">{kit.audience_note}</p>
        </div>
      )}

      {kit.rate_note && (
        <p className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/10 px-3 py-2 text-sm font-semibold text-fuchsia-200">
          {kit.rate_note}
        </p>
      )}

      {kit.contact_email && (
        <a
          href={`mailto:${kit.contact_email}?subject=${encodeURIComponent(`Working with @${profile.username}`)}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-black"
        >
          <Mail className="h-4 w-4" /> Email about a collaboration
        </a>
      )}
    </section>
  );
}