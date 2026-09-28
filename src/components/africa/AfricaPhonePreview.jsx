import React from 'react';
import { Heart, Instagram, Youtube, Calendar, Sparkles, Music2, Globe } from 'lucide-react';
import { Image } from '@/components/ui/image';

const previewLinks = [
  { label: 'Follow Me', icon: Heart },
  { label: 'Instagram', icon: Instagram },
  { label: 'TikTok', icon: Music2 },
  { label: 'YouTube', icon: Youtube },
  { label: 'Shop My Favorites', icon: Sparkles },
  { label: 'Book a Collab', icon: Calendar },
  { label: 'My Website', icon: Globe },
];

export default function AfricaPhonePreview() {
  return <div aria-label="Example BaddieLink Africa profile phone preview" className="w-[290px] max-w-full sm:w-[320px] shrink-0 rounded-[42px] p-2.5 bg-[#1c141d] border-2 border-white/15 shadow-[0_25px_50px_rgba(0,0,0,0.85)] relative z-20">
    <div className="rounded-[32px] bg-gradient-to-b from-[#180d16] via-[#10070e] to-[#0a0509] px-4 py-5 text-center border border-white/10 overflow-hidden">
      <p className="text-[10px] font-bold tracking-widest text-[#ff27ad]">BADDIELINK AFRICA</p>
      <div className="relative mx-auto w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#ff27ad] to-[#ffd7ba] shadow-md mt-4 mb-2">
        <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/6910b8dc2_generated_image.png" alt="Amara profile preview" className="w-full h-full rounded-full object-cover" />
      </div>
      <h3 className="font-serif text-lg font-bold text-white flex items-center justify-center gap-1">Amara <Heart className="w-3 h-3 text-[#ff27ad] fill-[#ff27ad]" /></h3>
      <p className="text-xs text-[#ff27ad] font-medium">Lagos, Nigeria</p>
      <p className="text-[10px] text-[#bdaeb7] mt-1">Fashion | Beauty | Lifestyle</p>
      <div className="flex justify-center gap-3 my-4 text-[#ff80cc]" aria-hidden="true"><Instagram className="w-4 h-4" /><Youtube className="w-4 h-4" /><Calendar className="w-4 h-4" /></div>
      <div className="space-y-2 text-left">
        {previewLinks.map(({ label, icon: Icon }, index) => <div key={label} className={index === 0 ? 'flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#ff27ad]/20 border border-[#ff27ad]/40 text-xs font-semibold text-white' : 'flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white'}>
          <span>{label}</span><Icon className="w-4 h-4 text-[#ff27ad]" />
        </div>)}
      </div>
    </div>
  </div>;
}