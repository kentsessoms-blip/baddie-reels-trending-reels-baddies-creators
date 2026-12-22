import React from "react";
import { Link } from "react-router-dom";
import { Crown } from "lucide-react";
import "@/components/brand/brand.css";

// The one logo lockup for the whole network: the Baddie crown mark and the
// product wordmark, always the same shape, type and pink. Every header renders
// this, so no page drifts into its own logo treatment.
export default function BaddieBrand({
  to = "/",
  name = "Baddie",
  suffix = "Link",
  trademark = false,
  size = "md",
  tone = "dark",
  className = "",
  onClick,
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`baddie-brand baddie-brand--${size} baddie-brand--${tone} ${className}`.trim()}
      aria-label={`${name}${suffix} home`}
    >
      <span className="baddie-brand-mark" aria-hidden="true">
        <Crown size={14} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className="baddie-brand-word">
        {name}
        <em>{suffix}</em>
        {trademark ? <sup>™</sup> : null}
      </span>
    </Link>
  );
}