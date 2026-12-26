import React from "react";
import { STUDIO_GROUPS, studioGroupFor } from "@/lib/creatorStudio";
import { Link } from "react-router-dom";
const active = "border-fuchsia-500/40 bg-fuchsia-500/15 text-white";
const inactive = "border-transparent text-white/60 hover:text-white hover:bg-white/5";
export default function CreatorStudioNav({ tab, onOpenTab }) {
  const group = studioGroupFor(tab);
  const renderTab = ([id,label]) => <button key={id} type="button" onClick={() => onOpenTab(id)} aria-current={tab === id ? "page" : undefined} className={`min-h-11 shrink-0 rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${tab === id ? active : inactive}`}>{label}</button>;
  return <nav aria-label="Creator Studio" className="min-w-0">
    <div className="hidden lg:flex lg:flex-col gap-4">
      {STUDIO_GROUPS.map(g => <section key={g.id} aria-label={g.label} className="flex flex-col gap-1"><p className="px-3 text-[11px] font-bold uppercase tracking-wider text-white/40">{g.label}</p>{g.tabs.map(renderTab)}</section>)}
      <Link to="/creator/earnings" className="min-h-11 rounded-xl px-3 py-3 text-sm text-fuchsia-300">Creator earnings ↗</Link>
      <Link to="/messages" className="min-h-11 rounded-xl px-3 py-3 text-sm text-fuchsia-300">Messages ↗</Link>
    </div>
    <div className="lg:hidden space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" aria-label="Studio sections">{STUDIO_GROUPS.map(g => <button key={g.id} type="button" aria-pressed={g.id === group.id} onClick={() => onOpenTab(g.tabs[0][0])} className={`min-h-11 rounded-xl border px-3 text-xs font-bold ${g.id === group.id ? active : inactive}`}>{g.label}</button>)}</div>
      <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 p-1" aria-label={group.label}>{group.tabs.map(renderTab)}</div>
    </div>
  </nav>;
}
