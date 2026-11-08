import React from "react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { hasGoodContrast } from "@/lib/profileTheme";

/**
 * Primary scheduling call to action on a public profile. Opens the creator's own
 * appointment service (Calendly, Booksy, StyleSeat, Square Appointments, …) in a
 * new tab, so fans can pick a time without hunting through the link list.
 */
export default function BookNowButton({ link, displayName, theme = "#ec4899", onTrack }) {
  if (!link?.url) return null;
  const name = displayName || "this creator";
  const text = hasGoodContrast("#ffffff", theme) ? "#ffffff" : "#111111";

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      onClick={() => onTrack?.(link)}
      aria-label={`Book an appointment with ${name}`}
      className="group relative isolate flex w-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-3.5 transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        background: `linear-gradient(135deg, ${theme}, ${theme}cc)`,
        boxShadow: `0 10px 28px ${theme}4d`,
        color: text,
      }}
    >
      <span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition group-hover:scale-105"
        style={{ background: text === "#ffffff" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)" }}
      >
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-base font-bold leading-tight">Book Now</span>
        <span className="mt-0.5 block text-xs opacity-80">
          Pick a time{link.label ? ` via ${link.label}` : ""}
        </span>
      </span>
      <ArrowUpRight className="h-5 w-5 shrink-0 opacity-80 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
    </a>
  );
}