import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Image } from '@/components/ui/image';

const HERO_IMAGE = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/6910b8dc2_generated_image.png';

export default function AfricaHero() {
  return (
    <section className="relative isolate flex min-h-[630px] items-end overflow-hidden bg-africa-surface text-africa-cream sm:items-center">
      <Image src={HERO_IMAGE} alt="African creators together at golden hour" className="absolute inset-0 -z-20 h-full w-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-africa-surface via-africa-surface/70 to-africa-surface/10 sm:bg-gradient-to-r sm:from-africa-surface sm:via-africa-surface/90 sm:to-transparent" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-24 sm:px-8 sm:py-28">
        <div className="max-w-xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-africa-gold">Introducing Baddie.Africa</p>
          <h1 className="font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">Baddies <em className="text-africa-gold">Africa</em></h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-africa-cream sm:text-lg">Your story. Your links. Your community. One beautiful home for everything you create and share.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-africa-gold px-7 py-3.5 text-sm font-bold text-africa-surface transition hover:opacity-90">Create your page <ArrowRight size={17} /></Link>
            <a href="#explore" className="inline-flex items-center rounded-full border border-africa-cream/50 px-7 py-3.5 text-sm font-semibold text-africa-cream transition hover:border-africa-gold hover:text-africa-gold">Explore Africa</a>
          </div>
        </div>
      </div>
    </section>
  );
}