import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, ArrowUpRight, Users } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { SHOWCASE_CATEGORY_LABELS } from '@/lib/showcaseOptions';
import { publicHandle } from '@/lib/creatorDiscover.mjs';
export default function DiscoverCreatorCard({card,brand}) {
  const [badPhoto,setBadPhoto]=useState(false);
  const handle=publicHandle(card.username); if(!handle)return null;
  const display=card.display_name||handle, place=[card.city,card.country].filter(Boolean).join(', ');
  const to=brand==='Baddie'?'/profile/'+encodeURIComponent(handle):'/'+encodeURIComponent(handle);
  const color=brand==='Baddie'?'text-fuchsia-300':'text-red-300';
  const count=Number(card.baddielink_followers)||0;
  return <Link to={to} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] text-white transition hover:border-white/35 focus-visible:ring-2 focus-visible:ring-white/70" aria-label={'View '+display+' creator profile'}>
    <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
      {card.photo_url&&!badPhoto?<Image src={card.photo_url} alt={display} loading="lazy" onError={()=>setBadPhoto(true)} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"/>:<div className="grid h-full w-full place-items-center text-5xl font-bold text-white/30">{display.slice(0,1).toUpperCase()}</div>}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"/>
      <div className="absolute inset-x-3 bottom-3"><div className="flex min-w-0 items-center gap-1.5"><strong className="truncate text-base">{display}</strong>{card.verified===true&&<BadgeCheck className={'h-5 w-5 shrink-0 '+color} aria-label="Verified creator"/>}</div><p className="truncate text-sm text-white/75">@{handle}</p></div>
    </div>
    <div className="space-y-2 p-3 sm:p-4">
      {place&&<p className="flex items-start gap-1.5 text-xs text-white/60"><MapPin className="h-4 w-4 shrink-0"/><span className="break-words">{place}</span></p>}
      <div className="flex flex-wrap gap-1">{(Array.isArray(card.categories)?card.categories:[]).slice(0,3).map(c=><span key={c} className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px]">{SHOWCASE_CATEGORY_LABELS[c]||c}</span>)}</div>
      {count>0&&<p className="flex items-center gap-1.5 text-xs text-white/60"><Users className="h-4 w-4"/>{count.toLocaleString()} followers</p>}
      <p className={'flex items-center justify-between border-t border-white/10 pt-3 text-sm font-semibold '+color}>View profile <ArrowUpRight className="h-4 w-4"/></p>
    </div>
  </Link>;
}

