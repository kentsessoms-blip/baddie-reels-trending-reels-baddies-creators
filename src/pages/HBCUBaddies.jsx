import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function HBCUBaddies() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <header className="border-b border-border px-6 py-5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4" aria-label="Main navigation">
          <Link to="/" className="text-lg font-bold">HBCUBaddie.me</Link>
          <Link to="/login" className="text-sm font-medium underline underline-offset-4">Log in</Link>
        </nav>
      </header>
      <main>
        <div className="relative h-[360px] sm:h-[480px] overflow-hidden">
          <Image src="https://hbcubaddies.com/cdn/shop/files/IMG_0072.jpg?v=1774542522&width=1920" alt="HBCU Campus Baddies fashion magazine collage on a brick wall" className="h-full w-full object-cover" fetchPriority="high" />
        </div>
        <section className="relative mx-auto -mt-16 w-[calc(100%-3rem)] max-w-2xl rounded-3xl border border-border bg-background px-6 py-10 text-center shadow-lg sm:px-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Exclusive for the baddest on campus!</p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">HBCU Baddie</h1>
          <p className="mt-4 text-lg font-semibold">Your campus. Your links. Your world.</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Bring your socials, content, and campus connections together in one BaddieLink profile.</p>
          <Link to="/register" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground hover:bg-primary/90">Create your profile</Link>
        </section>
        <div className="h-12" />
      </main>
    </div>
  );
}