import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

// One honest state on the share page: what this link resolves to right now, and
// the single next step that makes sense for it.
export default function VibeShareNotice({ icon: Icon = ShieldAlert, title, body, ctaLabel, ctaTo }) {
  return <div className="vf-watch-state" role="status">
    <Icon className="h-6 w-6" />
    <p className="text-sm font-bold text-vibes-paper">{title}</p>
    {body && <p className="max-w-[320px] text-xs leading-relaxed text-vibes-paper/70">{body}</p>}
    {ctaLabel && ctaTo && <Link to={ctaTo} className="vf-watch-btn vf-watch-btn-primary mt-1">{ctaLabel}</Link>}
  </div>;
}