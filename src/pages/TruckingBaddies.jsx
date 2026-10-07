import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, MapPin, Route, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Image } from "@/components/ui/image";

const HERO_IMAGE = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a60bfc295_generated_image.png";

export default function TruckingBaddies() {
  return (
    <main className="min-h-screen overflow-hidden bg-bl-ink text-bl-ivory">
      <header className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-10">
        <Link to="/" className="font-display text-xl font-semibold tracking-tight">BaddieLink<span className="text-bl-pink">.</span></Link>
        <Link to="/register" className="rounded-full border border-bl-ivory/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition hover:border-bl-pink hover:text-bl-pink">Join now</Link>
      </header>

      <section className="relative min-h-[650px] border-y border-bl-ivory/10">
        <Image src={HERO_IMAGE} alt="Professional truck driver beside a semi truck" className="absolute inset-0 h-full w-full opacity-70" focalPointX={0.7} focalPointY={0.45} />
        <div className="absolute inset-0 bg-gradient-to-b from-bl-ink/20 via-bl-ink/55 to-bl-ink sm:bg-gradient-to-r sm:from-bl-ink sm:via-bl-ink/75 sm:to-transparent" />
        <div className="relative z-10 flex min-h-[650px] max-w-6xl items-end px-5 pb-14 pt-24 sm:px-10 sm:pb-20">
          <div className="max-w-xl">
            <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.23em] text-bl-pink"><Route className="h-4 w-4" /> BaddieLink presents</p>
            <h1 className="font-display text-6xl leading-[0.86] tracking-[-0.06em] sm:text-8xl">Trucking<br /><em className="font-normal text-bl-pink">Baddies.</em></h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-bl-ivory/75 sm:text-lg">A home base for women who keep the world moving, on the road, in the office, and behind the business.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bl-pink px-6 text-sm font-extrabold text-bl-ink transition hover:bg-bl-ivory">Join the movement <ArrowRight className="h-4 w-4" /></Link>
              <a href="#road-map" className="inline-flex min-h-12 items-center rounded-full border border-bl-ivory/40 px-6 text-sm font-bold transition hover:border-bl-pink hover:text-bl-pink">Explore the road map</a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-10 sm:py-24" id="road-map">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-bl-pink">More than miles</p>
          <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] sm:text-6xl">Built for every woman moving the industry forward.</h2>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-bl-ivory/15 bg-bl-ivory/15 sm:grid-cols-3">
          <Feature icon={Users} title="Community" text="Find your people, share your wins, and stay connected wherever the route takes you." />
          <Feature icon={Sparkles} title="Visibility" text="Showcase your journey, business, services, and creator profile in one beautiful link." />
          <Feature icon={ShieldCheck} title="Opportunity" text="Discover mentorship, resources, and career paths designed for women in trucking." />
        </div>
      </section>

      <section className="border-y border-bl-ivory/10 bg-bl-panel px-5 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-bl-pink">Your lane. Your link.</p>
            <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] sm:text-6xl">Make your name travel further.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-bl-ivory/70">Give people one place to connect with your socials, services, booking links, storefront and story.</p>
            <Link to="/register" className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-bl-pink hover:text-bl-ivory">Create your BaddieLink <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <RoadCard label="On the road" title="Driver stories" icon={Route} />
            <RoadCard label="At the table" title="Women-owned fleets" icon={BadgeCheck} />
            <RoadCard label="In your city" title="Regional connections" icon={MapPin} />
            <RoadCard label="For what's next" title="Mentorship & resources" icon={Sparkles} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-bl-pink">The open road is yours</p>
        <h2 className="mt-4 font-display text-5xl tracking-[-0.05em] sm:text-7xl">Drive it your way.</h2>
        <Link to="/register" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-bl-pink px-7 text-sm font-extrabold text-bl-ink transition hover:bg-bl-ivory">Join Trucking Baddies <ArrowRight className="h-4 w-4" /></Link>
      </section>
    </main>
  );
}

function Feature({ icon: Icon, title, text }) {
  return <article className="bg-bl-ink p-7 sm:p-8"><Icon className="h-6 w-6 text-bl-pink" /><h3 className="mt-8 text-xl font-extrabold">{title}</h3><p className="mt-3 text-sm leading-relaxed text-bl-ivory/65">{text}</p></article>;
}

function RoadCard({ icon: Icon, label, title }) {
  return <article className="min-h-44 rounded-2xl border border-bl-ivory/10 bg-bl-ink p-5"><Icon className="h-5 w-5 text-bl-pink" /><p className="mt-9 text-[11px] font-bold uppercase tracking-[0.18em] text-bl-ivory/45">{label}</p><h3 className="mt-1 text-lg font-bold">{title}</h3></article>;
}