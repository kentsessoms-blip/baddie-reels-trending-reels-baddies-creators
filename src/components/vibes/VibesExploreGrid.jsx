import React from "react";
import { Heart, Play, Share2 } from "lucide-react";
import { Image } from "@/components/ui/image";

const PLACEHOLDERS = [
  ["https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png", "@maya.mode", "Late-night lookbook energy", "24.8K", "1.4K"],
  ["https://media.base44.com/images/public/6ab041b4a106539f0880807e/a5df1a206_generated_image.png", "@sol.afterhours", "Sunset, soundcheck, repeat.", "18.2K", "922"],
  ["https://media.base44.com/images/public/6ab041b4a106539f0880807e/1dd750358_generated_image.png", "@nina.moves", "Rooftop reset with me", "12.4K", "740"],
];
const categories = ["Trending", "Music", "Lifestyle", "Fashion", "Nightlife", "Travel", "Fitness"];

export default function VibesExploreGrid({ vibes, onOpen }) {
  const cards = vibes?.length ? vibes : PLACEHOLDERS.map(([image, username, caption, views, likes]) => ({ image, username, caption, views, likes }));
  return (
    <section id="explore" className="bg-vibes-panel px-5 py-16 text-vibes-paper sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl"><div id="categories" className="flex flex-wrap gap-2">{categories.map((category, index) => <button key={category} type="button" className={`min-h-10 rounded-full border px-4 text-xs font-black ${index === 0 ? "border-vibes-pink bg-vibes-pink text-vibes-surface" : "border-vibes-paper/15 text-vibes-paper"}`}>{category}</button>)}</div>
        <div className="mt-10 flex items-end justify-between gap-5"><div><p className="text-xs font-black uppercase tracking-[.22em] text-vibes-pink">Explore vibes</p><h2 className="mt-2 font-vibes-display text-4xl font-bold sm:text-5xl">Trending right now.</h2></div><a href="#creators" className="text-xs font-black uppercase tracking-[.15em] text-vibes-pink">View creators</a></div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-5">{cards.slice(0, 6).map((vibe, index) => { const image = vibe.image || vibe.reel_thumbnail; const username = vibe.username || vibe.creator?.username ? `@${vibe.username || vibe.creator?.username}` : PLACEHOLDERS[index % 3][1]; return <button key={vibe.id || username} type="button" onClick={() => onOpen(vibe)} className="group relative aspect-[9/16] overflow-hidden rounded-2xl bg-vibes-surface text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-vibes-pink">{image ? <Image src={image} alt="" className="h-full w-full transition duration-500 group-hover:scale-105" fittingType="fill" /> : <div className="h-full w-full bg-gradient-to-br from-vibes-pink/40 to-vibes-surface" />}<span className="absolute inset-0 bg-gradient-to-t from-vibes-surface via-transparent to-transparent" /><span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-vibes-surface/75"><Play className="h-4 w-4 fill-current" /></span><span className="absolute inset-x-3 bottom-3"><strong className="block text-sm">{username}</strong><span className="mt-1 block truncate text-xs text-vibes-paper/70">{vibe.caption || vibe.title || PLACEHOLDERS[index % 3][2]}</span><span className="mt-3 flex gap-3 text-[10px] font-bold text-vibes-paper/70"><span>{vibe.views || PLACEHOLDERS[index % 3][3]} views</span><span className="inline-flex gap-1"><Heart className="h-3 w-3" />{vibe.likes || PLACEHOLDERS[index % 3][4]}</span><Share2 className="h-3 w-3" /></span></span></button>; })}</div>
      </div>
    </section>
  );
}