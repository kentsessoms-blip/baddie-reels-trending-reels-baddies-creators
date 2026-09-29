import React from "react";
import { ArrowUpRight, Radio } from "lucide-react";
import { detectPlatform, PLATFORM_LABELS } from "@/lib/platforms";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import { Image } from "@/components/ui/image";
import LinkBackgroundPhoto from '@/components/LinkBackgroundPhoto';

export default function LiveLinkCard({ link, dark, theme, onOpen, verifiedTheme = false }) {
  const platform = PLATFORM_LABELS[detectPlatform(link.url)];
  if (verifiedTheme) return <a href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={(event) => onOpen(event, link)} target="_blank" rel="noopener noreferrer" className="vb-live relative isolate overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"><LinkBackgroundPhoto src={link.background_image} /><span className="relative z-10"><span className="block text-[10px] font-bold uppercase tracking-wider text-rose-200">● LIVE NOW</span><span className="block">{link.label}</span></span></a>;
  return <a
    href={link.access_level && link.access_level !== "public" ? "#" : link.url}
    onClick={(event) => onOpen(event, link)}
    target="_blank" rel="noopener noreferrer"
    className={`group relative isolate flex w-full items-center gap-3 overflow-hidden rounded-2xl border p-4 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${verifiedTheme ? "vb-live" : dark ? "bg-white/10 text-white" : "bg-white text-neutral-900 shadow-sm"}`}
    style={verifiedTheme ? undefined : { borderColor: theme, ...(link.background_image ? { color: '#fff' } : {}) }}
  >
    <LinkBackgroundPhoto src={link.background_image} />
    {link.custom_image ? <span className="relative z-10 shrink-0"><Image src={link.custom_image} alt="" className="h-11 w-11 rounded-xl object-cover" /></span> : <span className="relative z-10 shrink-0"><ServiceBadge link={link} size={44} /></span>}
    <span className="relative z-10 min-w-0 flex-1 text-left">
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"><Radio className="h-3 w-3" /> Live now</span>
      <span className="mt-1 block truncate text-base font-bold">{link.label}</span>
      {platform && <span className={`block text-xs ${dark ? "text-white/60" : "text-neutral-500"}`}>{platform}</span>}
    </span>
    <span className="relative z-10 flex shrink-0 items-center gap-1 text-xs font-bold">Join <ArrowUpRight className="h-4 w-4" /></span>
  </a>;
}