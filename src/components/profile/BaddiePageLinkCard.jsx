import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { hasGoodContrast } from "@/lib/profileTheme";

/**
 * Prominent entry point to the member's own BaddiePage — the expanded personal
 * mini-site that shares the same username and profile record. Visitors see it
 * on every public link-in-bio profile; the owner sees it there too, so the same
 * card doubles as their own preview.
 */
export default function BaddiePageLinkCard({ username, displayName, theme = "#ec4899", dark = true }) {
  if (!username) return null;
  const name = displayName || username;
  const onTheme = hasGoodContrast("#ffffff", theme) ? "#ffffff" : "#111111";

  return (
    <Link
      to={`/page/${encodeURIComponent(username)}`}
      aria-label={`Open ${name}'s BaddiePage`}
      className="group relative isolate flex w-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-4 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        background: dark
          ? `linear-gradient(135deg, ${theme}36, rgba(255,255,255,0.05) 58%, rgba(255,255,255,0.02))`
          : `linear-gradient(135deg, ${theme}24, #ffffff 58%)`,
        border: `1px solid ${theme}66`,
        boxShadow: `0 12px 32px ${theme}2e`,
      }}
    >
      <span
        className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-xl transition group-hover:scale-105"
        style={{ background: theme, color: onTheme }}
      >
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="relative z-10 min-w-0 flex-1 text-left">
        <span
          className="block text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color: theme }}
        >
          BaddiePage
        </span>
        <span className={`mt-0.5 block text-[15px] font-bold leading-tight ${dark ? "text-white" : "text-neutral-900"}`}>
          See the full BaddiePage
        </span>
        <span className={`mt-0.5 block text-xs leading-snug ${dark ? "text-white/60" : "text-neutral-500"}`}>
          Shop, gallery, bookings and more
        </span>
      </span>
      <ArrowUpRight
        className={`relative z-10 h-5 w-5 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${dark ? "text-white/70" : "text-neutral-500"}`}
        aria-hidden="true"
      />
    </Link>
  );
}