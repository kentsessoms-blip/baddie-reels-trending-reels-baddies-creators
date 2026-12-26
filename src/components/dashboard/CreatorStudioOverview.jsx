import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Film, Link2, Nfc, Sparkles, Wallet, MessageCircle, Radio } from "lucide-react";
const SHORTCUTS = [
  { label: "My BaddieLink", text: "Edit your profile, links and look", icon: Link2, tab: "profile" },
  { label: "My Reels", text: "Manage your videos and submissions", icon: Film, tab: "reels" },
  { label: "Cross-post Reels", text: "Prepare one video for your social channels", icon: Film, tab: "crosspost" },
  { label: "Live Studio", text: "Plan your broadcasts and test your camera", icon: Radio, tab: "broadcast" },
  { label: "Earnings", text: "See your creator payment status", icon: Wallet, to: "/creator/earnings" },
  { label: "Messages", text: "Open your creator inbox", icon: MessageCircle, to: "/messages" },
  { label: "BaddieTap", text: "Manage cards, QR and NFC devices", icon: Nfc, tab: "mytap" },
  { label: "AI tools", text: "Explore available writing tools", icon: Sparkles, tab: "ai" },
];
export default function CreatorStudioOverview({ profile, onOpenTab }) {
  return <section aria-label="Creator Studio overview" className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/10 to-white/[0.02] p-5 sm:p-6">
    <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">Baddie Creator Studio</p>
    <h1 className="mt-2 text-2xl font-bold text-white break-words">Welcome, {profile.display_name || profile.username}</h1>
    <p className="mt-2 text-sm text-white/60">One profile, one creator business. Choose what to do today.</p>
    <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {SHORTCUTS.map(({label,text,icon:Icon,tab,to}) => {
        const inner = <><Icon className="h-5 w-5 shrink-0 text-fuchsia-300" aria-hidden="true" /><span className="min-w-0 flex-1"><strong className="block text-sm">{label}</strong><small className="block mt-1 text-xs text-white/50">{text}</small></span><ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true"/></>;
        const style = "flex gap-3 items-start text-left rounded-xl border border-white/10 bg-white/[0.03] p-4 min-h-20 hover:border-fuchsia-500/40 transition";
        return to ? <Link className={style} key={label} to={to}>{inner}</Link> : <button className={style} key={label} type="button" onClick={() => onOpenTab(tab)}>{inner}</button>;
      })}
    </div>
    <Link to="/reels" className="mt-4 inline-flex text-sm font-bold text-fuchsia-300 underline">Watch the Reels feed ↗</Link>
  </section>;
}
