import React from "react";
import { Bookmark, UserRound } from "lucide-react";

const TABS = [
  { key: "profile", label: "My profile", Icon: UserRound },
  { key: "saved", label: "Saved", Icon: Bookmark },
];

// The owner-only switch between the public profile and the things they saved.
// It renders for the member who owns the page and never for a visitor, so a
// saved vibe is never exposed on someone else's profile.
export default function ProfileOwnerTabs({ value, onChange, dark = true }) {
  return <div role="tablist" aria-label="Your profile" className="mt-6 grid w-full grid-cols-2 gap-2">
    {TABS.map(({ key, label, Icon }) => {
      const active = value === key;
      return <button
        key={key}
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => onChange(key)}
        className={`flex min-h-11 items-center justify-center gap-2 rounded-full border text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${active
          ? dark ? "border-transparent bg-white text-neutral-900" : "border-transparent bg-neutral-900 text-white"
          : dark ? "border-white/20 text-white/70 hover:text-white" : "border-black/10 text-neutral-500 hover:text-neutral-900"}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" /> {label}
      </button>;
    })}
  </div>;
}