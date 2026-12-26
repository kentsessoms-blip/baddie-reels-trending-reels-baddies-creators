import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Film, Link2, LayoutPanelTop } from "lucide-react";
import { profileUrl, baddiePageUrl } from "@/lib/profileUrl";

// One account, three doors: the compact link-in-bio, the expanded BaddiePage and
// Baddie Reels. Every destination is the current creator's own record — nothing
// here creates a second identity or moves data.
export default function MemberDestinations({ profile, onOpenTab }) {
  if (!profile?.username) return null;
  const username = encodeURIComponent(profile.username);

  const items = [
    {
      icon: Link2,
      title: "Link in Bio",
      text: "Your compact page and every link.",
      to: `/${username}`,
      action: "View",
      external: true,
      href: profileUrl(profile.username),
    },
    {
      icon: LayoutPanelTop,
      title: "BaddiePage",
      text: "Your expanded page with photos and videos.",
      to: `/page/${username}`,
      action: "Open",
      external: true,
      href: baddiePageUrl(profile.username),
    },
    {
      icon: Film,
      title: "Baddie Reels",
      text: "Your approved videos, and the global feed.",
      onClick: () => onOpenTab?.("reels"),
      action: "Manage",
      extra: { to: "/reels", label: "Watch Reels" },
    },
  ];

  return (
    <section aria-label="Your pages" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-lg font-bold text-white">Your pages</h2>
      <p className="mt-0.5 text-xs text-white/50">One creator account powers these connected views. Manage them from Creator Studio.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.map(({ icon: Icon, title, text, to, href, action, external, onClick, extra }) => (
          <div key={title} className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-black/20 p-4">
            <Icon className="h-5 w-5 text-fuchsia-400" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-white">{title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/50">{text}</p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
              {to ? (
                <Link to={to} className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-fuchsia-400">
                  {action} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button type="button" onClick={onClick} className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-fuchsia-400">
                  {action} <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
              {external && href && (
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-xs text-white/45 underline">
                  Public link
                </a>
              )}
              {extra && (
                <Link to={extra.to} className="inline-flex min-h-9 items-center text-xs text-white/45 underline">
                  {extra.label}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
