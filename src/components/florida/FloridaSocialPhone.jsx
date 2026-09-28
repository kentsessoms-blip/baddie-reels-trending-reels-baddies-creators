import React from 'react';
import { Instagram, Music2, Youtube, Camera, CircleDot } from 'lucide-react';

const socials = [
  { label: 'Instagram', handle: '@yourname', Icon: Instagram, color: 'bg-gradient-to-br from-florida-purple via-florida-hot to-chart-4' },
  { label: 'TikTok', handle: '@yourname', Icon: Music2, color: 'bg-gradient-to-br from-chart-2 via-florida-purple to-florida-hot' },
  { label: 'YouTube', handle: 'Watch my videos', Icon: Youtube, color: 'bg-gradient-to-r from-destructive to-florida-hot' },
  { label: 'Snapchat', handle: 'Add me', Icon: Camera, color: 'bg-chart-4' },
  { label: 'Pinterest', handle: 'Get inspired', Icon: CircleDot, color: 'bg-gradient-to-r from-florida-hot to-florida-purple' },
];

export default function FloridaSocialPhone({ bright = false }) {
  return <div className={`flex justify-center border-t px-5 py-12 sm:py-16 ${bright ? 'border-border bg-secondary' : 'border-border/10 bg-foreground'}`} aria-label="Example phone profile with social links">
    <div className="w-full max-w-[310px] rounded-[2.8rem] border-[7px] border-florida-purple bg-foreground p-2 shadow-2xl ring-4 ring-florida-hot/30">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-florida-purple/80 via-florida-hot/25 to-foreground px-5 pb-8 pt-12 text-background">
        <div className="absolute left-1/2 top-3 h-5 w-24 -translate-x-1/2 rounded-full bg-foreground" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-florida-blush bg-florida-hot text-2xl font-bold">B</div>
        <div className="mt-3 text-center text-lg font-bold text-florida-blush">Your BaddieLink</div>
        <p className="mb-6 mt-1 text-center text-xs text-background/70">All your socials. One beautiful link.</p>
        <div className="space-y-2.5">
          {socials.map(({ label, handle, Icon, color }) => <div key={label} className="flex items-center gap-3 rounded-2xl border border-florida-hot/40 bg-florida-purple/25 p-2.5">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-background ${color}`}><Icon size={21} strokeWidth={2.2} /></span>
            <span className="min-w-0 flex-1"><strong className="block text-sm">{label}</strong><small className="block text-[11px] text-background/65">{handle}</small></span>
            <span className="pr-1 text-lg text-florida-blush" aria-hidden="true">›</span>
          </div>)}
        </div>
      </div>
    </div>
  </div>;
}