import React from "react";
import { Instagram, Music2, Ghost, Pin, ShoppingBag, CalendarDays, Wallet, Star, Send } from "lucide-react";

// Illustrative HTML mocks only: no names, counts, stats or activity.
const LINKS = [[Instagram, "Instagram", true], [Music2, "TikTok"], [Ghost, "Snapchat"], [Pin, "Pinterest"], [ShoppingBag, "Shop my picks"]];
const THEMES = [["Baddie", "from-bl-pink/60 to-bl-violet/50", ""], ["Neon", "from-cyan-400/40 to-slate-900", "Premium"], ["Luxury", "from-amber-200/40 to-bl-ink", "Premium"]];
const WORK = [[CalendarDays, "Book a session"], [ShoppingBag, "Shop my picks"], [Wallet, "Send a tip"]];

const LinksMock = () => (
  <div className="grid gap-2.5">
    {LINKS.map(([Icon, label, hot]) => (
      <div key={label} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${hot ? "border-bl-pink/50 bg-bl-pink/10" : "border-bl-ivory/10 bg-bl-ivory/[0.04] text-bl-ivory/85"}`}>
        <Icon className="h-4 w-4 text-bl-pink" aria-hidden="true" />{label}
        {hot && <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-bl-pink"><Star className="h-3 w-3 fill-current" aria-hidden="true" />Featured</span>}
      </div>
    ))}
  </div>
);

const LookMock = () => (
  <div className="grid grid-cols-3 gap-3">
    {THEMES.map(([name, tone, tag]) => (
      <div key={name} className="rounded-2xl border border-bl-ivory/10 bg-bl-ink p-2">
        <div className={`aspect-[9/14] rounded-xl bg-gradient-to-b ${tone} p-2.5`}>
          <div className="mx-auto mt-3 h-8 w-8 rounded-full bg-bl-ivory/80" />
          <div className="mt-4 space-y-1.5">{[0, 1, 2].map((i) => <div key={i} className="h-3 rounded-full bg-bl-ivory/30" />)}</div>
        </div>
        <p className="mt-2 text-center text-xs font-semibold">{name}<span className="block h-4 text-[10px] text-bl-pink">{tag}</span></p>
      </div>
    ))}
  </div>
);

const WorkMock = () => (
  <div className="grid gap-3">
    {WORK.map(([Icon, label]) => (
      <div key={label} className="flex items-center justify-between rounded-2xl bg-bl-ivory px-5 py-4 text-sm font-bold text-bl-ink">
        <span className="flex items-center gap-3"><Icon className="h-4 w-4 text-bl-pink-deep" aria-hidden="true" />{label}</span><span aria-hidden="true">→</span>
      </div>
    ))}
    <p className="text-center text-xs text-bl-ivory/60">Each button opens a link you add.</p>
  </div>
);

const ContactMock = () => (
  <div className="rounded-2xl border border-bl-ivory/10 bg-bl-ink p-5">
    <p className="text-sm font-bold">Get in touch</p>
    {["Name", "Email", "Message"].map((f) => <div key={f} className={`mt-3 rounded-xl border border-bl-ivory/10 px-3 pt-2.5 text-xs text-bl-ivory/50 ${f === "Message" ? "h-20" : "h-10"}`}>{f}</div>)}
    <div className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-bl-pink text-sm font-bold text-bl-ink"><Send className="h-4 w-4" aria-hidden="true" />Send</div>
  </div>
);

export const MOCKS = { links: LinksMock, look: LookMock, work: WorkMock, contact: ContactMock };